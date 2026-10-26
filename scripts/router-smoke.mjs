import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const origin = 'http://127.0.0.1:5181';
const browserPath = process.env.CHROME_PATH || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
assert(browserPath, 'Set CHROME_PATH to a Chromium browser executable.');
const browserProfile = mkdtempSync(resolve(tmpdir(), 'apex-router-smoke-'));
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '5181', '--strictPort'], { windowsHide: true, stdio: 'pipe' });
const browser = spawn(browserPath, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-software-rasterizer', '--in-process-gpu', '--no-first-run', '--remote-debugging-port=9243', `--user-data-dir=${browserProfile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let socket;
let nextId = 0;
const pending = new Map();
const errors = [];
const seen = [];
let role = 'USER';
let refreshFails = false;
const adminReviews = [
  { id: 'review-1', productId: 'product-1', productName: 'Giày chạy bộ', rating: 5, comment: 'Rất tốt', status: 'VISIBLE', version: 3, createdAt: '2025-03-12T10:00:00Z', verifiedPurchase: true },
  { id: 'review-2', productId: 'product-1', productName: 'Giày chạy bộ', rating: 4, comment: 'Thoải mái', status: 'VISIBLE', version: 1, createdAt: '2025-03-11T10:00:00Z' },
  { id: 'review-3', productId: 'product-2', productName: 'Tạ tay', rating: 2, comment: 'Chưa phù hợp', status: 'HIDDEN', version: 2, createdAt: '2025-03-10T10:00:00Z' },
  { id: 'review-4', productId: 'product-3', productName: 'Áo tập', rating: 3, comment: 'Đã xóa', status: 'HIDDEN', version: 1, deleted: true },
];
const productReviews = [];
const user = () => ({ id: 'test-user', fullName: 'Tài khoản kiểm thử', email: 'test@example.com', role });
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error('CDP timeout: ' + method)); } }, 15000).unref();
  socket.send(JSON.stringify({ id, method, params }));
});
async function until(fn, description) {
  for (let i = 0; i < 100; i++) {
    if (await fn()) return;
    await delay(100);
  }
  throw new Error(`Timed out: ${description}`);
}
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result?.value;
};
const go = async (path) => { await evaluate('window.__previousDocument = true'); await send('Page.navigate', { url: origin + path }); await until(() => evaluate('!window.__previousDocument && !!document.querySelector("#root")?.children.length'), path); };
const pathIs = (path) => until(() => evaluate(`location.pathname === ${JSON.stringify(path)} && !document.body.innerText.includes('Đang kiểm tra phiên')`), `path ${path}`);
const clickText = (text, selector = 'button,a') => evaluate(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find(el => el.textContent.replace(/\\s+/g, '') === ${JSON.stringify(text.replace(/\s+/g, ''))}); if (!el) throw new Error('Missing element: ' + ${JSON.stringify(text)}); el.click(); })()`);
async function fill(selector, value) {
  await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error('Missing input'); const prototype = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(prototype, 'value').set.call(el, ${JSON.stringify(value)}); el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
}
async function loginAs(nextRole) {
  role = nextRole;
  await go('/login');
  await until(() => evaluate('!!document.querySelector("input[type=email]")'), 'login form');
  await fill('input[type=email]', 'test@example.com');
  await fill('input[type=password]', 'Password123!');
  await evaluate('document.querySelector("form.mt-6").requestSubmit()');
  await pathIs(role === 'ADMIN' ? '/admin' : '/');
}
try {
  await until(async () => { try { return (await fetch(origin, { signal: AbortSignal.timeout(1000) })).ok; } catch { return false; } }, 'vite');
  let targets;
  await until(async () => { try { targets = await (await fetch('http://127.0.0.1:9243/json/list', { signal: AbortSignal.timeout(1000) })).json(); return targets.length > 0; } catch { return false; } }, 'chrome');
  console.log('Browser ready');
  socket = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve) => socket.addEventListener('open', resolve, { once: true }));
  socket.addEventListener('message', async (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id) {
      const waiter = pending.get(msg.id); pending.delete(msg.id);
      if (msg.error && !msg.error.message.includes('Invalid InterceptionId')) waiter?.reject(new Error(JSON.stringify(msg.error))); else waiter?.resolve(msg.result);
    }
    if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails);
    if (msg.method === 'Fetch.requestPaused') {
      const { requestId, request } = msg.params;
      if (!request.url.startsWith(origin)) { await send('Fetch.failRequest', { requestId, errorReason: 'Aborted' }); return; }
      if (!new URL(request.url).pathname.startsWith('/api/')) { await send('Fetch.continueRequest', { requestId }); return; }
      const path = new URL(request.url).pathname;
      seen.push({ path, method: request.method, body: request.postData });
      let data = null;
      let status = 200;
      if (path === '/api/auth/login') data = { token: 'test-access', refreshToken: 'test-refresh', user: user() };
      else if (path === '/api/users/me') {
        if (!request.headers.Authorization || request.headers.Authorization === 'Bearer expired-test' || refreshFails) status = 401;
        else data = user();
      } else if (path === '/api/auth/refresh') {
        status = refreshFails ? 401 : 200;
        data = { token: 'test-access-new', refreshToken: 'test-refresh-new' };
      } else if (path === '/api/categories') data = [{ id: 'cat-1', name: 'Chạy bộ', description: 'Giày chạy bộ', subCategories: [] }];
      else if (path.includes('/api/products/category/')) data = { content: [{ id: 'product-1', name: 'Giày chạy bộ', price: 500000, stockQuantity: 10, status: 'ACTIVE' }] };
      else if (path === '/api/admin/products') data = [];
      else if (path === '/api/admin/reviews' && request.method === 'GET') {
        const query = new URL(request.url).searchParams;
        let list = adminReviews.filter((review) => query.get('includeDeleted') !== 'false' || !review.deleted);
        if (query.has('status')) list = list.filter((review) => review.status === query.get('status'));
        if (query.has('rating')) list = list.filter((review) => review.rating === Number(query.get('rating')));
        const page = Number(query.get('page') || 0);
        const size = Number(query.get('size') || 20);
        data = { content: list.slice(page * size, page * size + size), totalElements: list.length, totalPages: Math.ceil(list.length / size), number: page, size };
      } else if (/^\/api\/admin\/reviews\/[^/]+\/(hide|unhide)$/.test(path) && request.method === 'POST') {
        const [, reviewId, action] = path.match(/^\/api\/admin\/reviews\/([^/]+)\/(hide|unhide)$/);
        const requestBody = JSON.parse(request.postData || '{}');
        const review = adminReviews.find((entry) => entry.id === reviewId);
        assert(review);
        assert(Number.isInteger(requestBody.version));
        assert(requestBody.reason.trim());
        review.status = action === 'hide' ? 'HIDDEN' : 'VISIBLE';
        review.version += 1;
        data = review;
      }
      else if (path === '/api/orders/order-1/products/product-1/review' && request.method === 'POST') {
        const requestBody = JSON.parse(request.postData || '{}');
        assert.equal(role, 'USER');
        assert.equal(requestBody.schemaVersion, 1);
        assert.equal(requestBody.rating, 5);
        assert.match(requestBody.comment, /Giày rất tốt/);
        productReviews.unshift({
          id: 'saved-review-1',
          rating: requestBody.rating,
          comment: requestBody.comment,
          verifiedPurchase: true,
          createdAt: '2025-03-12T10:00:00Z',
        });
        data = productReviews[0];
      }
      else if (path === '/api/products/product-1/reviews/summary') {
        const ratingCounts = Object.fromEntries([1, 2, 3, 4, 5].map((stars) => [
          stars,
          productReviews.filter((review) => review.rating === stars).length,
        ]));
        const count = productReviews.length;
        data = {
          count,
          reviewCount: count,
          averageRating: count ? productReviews.reduce((sum, review) => sum + review.rating, 0) / count : null,
          ratingCounts,
        };
      }
      else if (path === '/api/products/product-1/reviews') {
        const query = new URL(request.url).searchParams;
        const page = Number(query.get('page') || 0);
        const size = Number(query.get('size') || 10);
        data = {
          content: productReviews.slice(page * size, page * size + size),
          totalElements: productReviews.length,
          totalPages: Math.ceil(productReviews.length / size),
          number: page,
          size,
        };
      }
      else if (path === '/api/products/product-1') data = { id: 'product-1', name: 'Giày chạy bộ', price: 500000, stockQuantity: 10, status: 'ACTIVE', description: 'Giày chạy bộ thử nghiệm', imageUrls: [] };
      else if (path.startsWith('/api/products')) data = { content: [], totalElements: 0, totalPages: 0 };
      await send('Fetch.fulfillRequest', { requestId, responseCode: status, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }], body: Buffer.from(JSON.stringify({ data, message: status === 200 ? 'Thành công' : 'Phiên không hợp lệ' })).toString('base64') });
    }
  });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await go('/'); await evaluate('localStorage.clear()');
  await go('/admin/products'); await pathIs('/login');
  assert.equal(await evaluate('document.querySelectorAll("header").length'), 1);
  console.log('PASS guest admin URL redirects to login; one shared header');
  await loginAs('USER');
  await until(() => evaluate('document.body.innerText.includes("Tài khoản kiểm thử")'), 'user header');
  assert.equal(await evaluate('!![...document.querySelectorAll("a")].find(a => a.pathname === "/admin")'), false);
  await go('/product/product-1'); await pathIs('/product/product-1');
  await until(() => evaluate('!!document.querySelector("#review-order-id")'), 'product review form');
  await fill('#review-order-id', 'order-1');
  await fill('input[placeholder^="Ví dụ:"]', 'Giày rất tốt');
  await fill('textarea', 'Đệm êm và vừa chân.');
  await clickText('Gửi đánh giá');
  await until(() => evaluate('document.body.innerText.includes("Đánh giá đã được lưu thành công")'), 'review creation success');
  await until(() => evaluate('document.body.innerText.includes("Dựa trên 1 đánh giá")'), 'review statistics refreshed');
  assert(seen.some((entry) => entry.path === '/api/orders/order-1/products/product-1/review' && entry.method === 'POST'));
  assert(await evaluate('document.body.innerText.includes("Giày rất tốt")'));
  await go('/admin/categories'); await pathIs('/forbidden');
  console.log('PASS user login returns home; user blocked from admin URL');
  await clickText('Đăng xuất'); await pathIs('/login');
  await loginAs('ADMIN');
  await clickText('Sản Phẩm'); await pathIs('/admin/products');
  await clickText('Danh Mục'); await pathIs('/admin/categories');
  await clickText('Bảng Điều Khiển'); await pathIs('/admin');
  await clickText('Kiểm Duyệt Đánh Giá'); await pathIs('/admin/reviews');
  await until(() => evaluate('document.querySelectorAll(".review-card").length === 3'), 'admin reviews list');
  assert(await evaluate('document.body.innerText.includes("Kiểm duyệt đánh giá khách hàng")'));
  assert(await evaluate('document.body.innerText.includes("TỔNG ĐÁNH GIÁ")'));
  await clickText('Ẩn đánh giá');
  await fill('textarea#moderation-reason', 'Vi phạm quy định');
  await clickText('Xác nhận');
  await until(() => evaluate('document.body.innerText.includes("Đã ẩn 1 đánh giá")'), 'hide review success');
  assert(seen.some((entry) => entry.path === '/api/admin/reviews/review-1/hide' && entry.method === 'POST' && JSON.parse(entry.body).version === 3 && JSON.parse(entry.body).reason === 'Vi phạm quy định'));
  await evaluate('[...document.querySelectorAll(".review-tabs button")].find(button => button.textContent.trim().startsWith("Đã ẩn")).click()');
  await until(() => evaluate('document.querySelectorAll(".review-card").length === 2'), 'hidden review filter');
  await clickText('Hiện đánh giá');
  await fill('textarea#moderation-reason', 'Đã xác minh lại');
  await clickText('Xác nhận');
  await until(() => evaluate('document.body.innerText.includes("Đã hiện 1 đánh giá")'), 'unhide review success');
  assert(seen.some((entry) => entry.path === '/api/admin/reviews/review-1/unhide' && entry.method === 'POST' && JSON.parse(entry.body).version === 4 && JSON.parse(entry.body).reason === 'Đã xác minh lại'));
  await go('/admin/categories'); await pathIs('/admin/categories');
  assert(await evaluate('document.body.innerText.includes("Quản trị viên:")'));
  console.log('PASS admin login, all admin routes including review moderation and filters, session restored on reload');
  await evaluate('localStorage.setItem("accessToken", "expired-test")');
  await go('/admin/categories'); await pathIs('/admin/categories');
  await until(() => evaluate('localStorage.getItem("accessToken") === "test-access-new"'), 'refresh token rotation');
  console.log('PASS expired access token refreshes and restores admin session');
  refreshFails = true;
  await go('/admin'); await pathIs('/login');
  assert.equal(await evaluate('localStorage.getItem("accessToken")'), null);
  console.log('PASS expired and revoked session clears tokens and returns to login');
  refreshFails = false;
  await go('/register/verify'); await pathIs('/register');
  await evaluate('localStorage.setItem("pendingEmail", "test@example.com")');
  await go('/register/verify'); await pathIs('/register/verify');
  assert(await evaluate('document.body.innerText.includes("test@example.com")'));
  await go('/'); await clickText('Khám phá sản phẩm'); await pathIs('/catalog');
  assert.equal(await evaluate('document.body.innerText.includes("Add Product (Admin)")'), false);
  await go('/'); await until(() => evaluate('!![...document.querySelectorAll("button")].find(b => b.textContent.includes("Xem thêm"))'), 'home category');
  await clickText('Xem thêm →'); await pathIs('/catalog');
  assert.equal(await evaluate('new URLSearchParams(location.search).get("categoryId")'), 'cat-1');
  await go('/forgot-password'); await pathIs('/forgot-password');
  await go('/does-not-exist'); assert(await evaluate('document.body.innerText.includes("Không tìm thấy trang")'));
  console.log('PASS OTP guard, home catalog/category links, guest product controls, password and 404 routes');
  assert.equal(errors.length, 0, JSON.stringify(errors));
  console.log(`PASS no uncaught browser exceptions; ${seen.length} mocked API requests`);
} catch (error) {
  console.log('Browser diagnostic', await evaluate('({ url: location.href, text: document.body.innerText.slice(0,1500) })').catch(() => null), errors);
  throw error;
} finally {
  if (socket?.readyState === WebSocket.OPEN) await send('Browser.close').catch(() => {});
  socket?.close(); browser.kill(); vite.kill();
  await delay(500);
  // Delete only the unique temporary profile created by this test.
  if (resolve(browserProfile).startsWith(resolve(tmpdir(), 'apex-router-smoke-'))) {
    rmSync(browserProfile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
