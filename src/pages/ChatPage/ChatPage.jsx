import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bot, Send, X, MessageCircle, ExternalLink, ShoppingBag, RefreshCw } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { sendChatMessage, getChatHistory } from '../../api/chatApi';
import { addToCart } from '../../api/cartApi';
import { addToGuestCart } from '../../utils/guestCart';
import { readGuestChat, saveGuestChat, guestChatContext, GUEST_CHAT_KEY } from '../../utils/guestChat';
import { apiError } from '../../utils/apiError';
import { money } from '../../utils/orderDisplay';
import '../../components/Commerce.css';
import './Chat.css';

export default function ChatPage() {
  const { user, loading } = useAuth();
  return <main className="commerce-page"><div className="commerce-wrap chat-page-wrap">
    <div className="commerce-heading"><div><p className="commerce-eyebrow">APEXSPORT / Trợ lý mua sắm</p><h1>Tìm đồ thể thao cùng AI</h1><p className="commerce-muted">Chia sẻ nhu cầu, ngân sách hoặc thương hiệu bạn yêu thích.</p></div><Link className="commerce-button" to="/catalog">Khám phá sản phẩm</Link></div>
    {loading ? <p role="status">Đang tải...</p> : <ChatWorkspace key={user?.id || 'guest'} user={user} />}
  </div></main>;
}

export function FloatingChat() {
  const [open, setOpen] = useState(false);
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin') || pathname === '/chat' || (pathname.startsWith('/payments/') || pathname.startsWith('/payment/'))) return null;
  return <div className="chat-floating">
    {open && <section className="chat-floating-panel" role="dialog" aria-modal="false" aria-labelledby="floating-chat-title">
      <div className="chat-panel-heading"><div><Bot size={25} /><strong id="floating-chat-title">AI tư vấn sản phẩm</strong></div><div><Link to="/chat" aria-label="Mở trang trò chuyện" onClick={() => setOpen(false)}><ExternalLink size={21} /></Link><button aria-label="Đóng trò chuyện" onClick={() => setOpen(false)}><X size={23} /></button></div></div>
      {loading ? <p role="status">Đang tải...</p> : <ChatWorkspace key={user?.id || 'guest'} user={user} compact />}
    </section>}
    <button className="chat-launcher" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-label={open ? 'Thu nhỏ AI Chatbox' : 'Mở AI Chatbox'}><MessageCircle size={25} />{open ? 'Thu nhỏ' : 'AI tư vấn'}</button>
  </div>;
}

function ChatWorkspace({ user, compact = false }) {
  const [messages, setMessages] = useState(() => user ? [] : readGuestChat());
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(!!user);
  const [busy, setBusy] = useState(false);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [error, setError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [storageError, setStorageError] = useState('');
  const [page, setPage] = useState(0);
  const [more, setMore] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState('');
  const controller = useRef(null);
  const alive = useRef(true);
  const scrollArea = useRef(null);
  const scrollToEnd = useRef(true);
  const textarea = useRef(null);

  const loadHistory = useCallback(async (nextPage = 0, signal, reply) => {
    if (!user) return;
    setHistoryBusy(true); setHistoryError('');
    try {
      const response = await getChatHistory({ page: nextPage, size: 20 }, { signal });
      const data = response.data?.data;
      if (!Array.isArray(data?.content)) throw new Error('Lịch sử trò chuyện không hợp lệ.');
      if (!alive.current || signal?.aborted) return;
      const list = [...data.content].reverse();
      if (reply) {
        const answer = list.findLast(turn => turn.sender === 'ASSISTANT' && turn.message === reply.reply);
        if (answer) answer.products = reply.products;
      }
      setMessages(current => nextPage === 0 ? list : [...list, ...current].filter((turn, index, all) => all.findIndex(other => other.id === turn.id) === index));
      setPage(nextPage); setMore(nextPage + 1 < data.totalPages);
    } catch (error) {
      if (alive.current && !signal?.aborted) setHistoryError(apiError(error));
    } finally { if (alive.current && !signal?.aborted) { setLoading(false); setHistoryBusy(false); } }
  }, [user]);

  useEffect(() => {
    alive.current = true;
    controller.current = new AbortController();
    const timer = setTimeout(() => loadHistory(0, controller.current.signal), 0);
    const storageChanged = event => { if (!user && (event.key === GUEST_CHAT_KEY || event.key === null)) setMessages(readGuestChat()); };
    window.addEventListener('storage', storageChanged);
    return () => { alive.current = false; clearTimeout(timer); controller.current?.abort(); window.removeEventListener('storage', storageChanged); };
  }, [loadHistory, user]);
  useEffect(() => {
    if (scrollToEnd.current && scrollArea.current) scrollArea.current.scrollTo({ top: scrollArea.current.scrollHeight, behavior: 'smooth' });
  }, [messages, pendingQuestion, busy]);
  const send = async event => {
    event.preventDefault();
    const question = input.trim();
    if (!question || question.length > 1000 || busy || loading || historyBusy) return;
    setBusy(true); setError(''); setPendingQuestion(question); scrollToEnd.current = true;
    const body = { message: question, ...(!user ? { history: guestChatContext(messages) } : {}) };
    try {
      const response = await sendChatMessage(body, { signal: controller.current.signal, skipAuth: !user });
      if (!alive.current) return;
      const answer = response.data?.data;
      if (!answer?.reply) throw new Error('Chưa nhận được câu trả lời. Vui lòng kiểm tra lại lịch sử trước khi gửi lại.');
      const time = new Date().toISOString(), turnId = crypto.randomUUID();
      const next = [...messages, { id: `${turnId}-0`, sender: 'USER', message: question, createdAt: time },
        { id: `${turnId}-1`, sender: 'ASSISTANT', message: answer.reply, createdAt: time, products: answer.products || [] }];
      setMessages(next); setInput(''); setPendingQuestion('');
      if (user) await loadHistory(0, controller.current.signal, answer);
      else {
        try { saveGuestChat(next); setStorageError(''); }
        catch { setStorageError('Trình duyệt chưa lưu được lịch sử. Cuộc trò chuyện hiện tại vẫn hiển thị trong trang này.'); }
      }
    } catch (error) {
      if (alive.current && !controller.current.signal.aborted) {
        setError(`${apiError(error)}${user ? ' Nếu kết nối bị ngắt, tải lại lịch sử trước khi gửi lại.' : ''}`);
        setPendingQuestion('');
      }
    } finally { if (alive.current) { setBusy(false); textarea.current?.focus(); } }
  };
  const clearGuest = () => {
    try { localStorage.removeItem(GUEST_CHAT_KEY); setMessages([]); setStorageError(''); }
    catch { setStorageError('Không thể xóa lịch sử trên trình duyệt.'); }
  };
  return <section className={`chat-workspace ${compact ? 'compact' : ''}`}>
    <div className="chat-privacy"><Bot size={21} /><span>{user ? 'Lịch sử được lưu trong tài khoản của bạn.' : 'Bạn đang chat với tư cách khách. Lịch sử chỉ lưu trên trình duyệt này.'}</span>
      {user ? <button type="button" onClick={() => { scrollToEnd.current = true; loadHistory(0, controller.current.signal); }} disabled={busy || historyBusy} aria-label="Tải lại lịch sử chat"><RefreshCw size={19} /></button> : messages.length > 0 && <button type="button" onClick={clearGuest} disabled={busy}>Xóa lịch sử</button>}
    </div>
    <div className="chat-messages" ref={scrollArea} role="log" aria-label="Nội dung trò chuyện" aria-busy={busy || loading}>
      {loading && <p role="status" className="commerce-muted">Đang tải lịch sử trò chuyện...</p>}
      {historyError && <p role="alert" className="commerce-alert error">Chưa tải được lịch sử: {historyError} <button type="button" disabled={busy || historyBusy} onClick={() => loadHistory(0, controller.current.signal)}>Thử lại</button></p>}
      {more && <button type="button" className="chat-older" disabled={historyBusy || busy} onClick={() => { scrollToEnd.current = false; loadHistory(page + 1, controller.current.signal); }}>{historyBusy ? 'Đang tải...' : 'Xem tin nhắn trước'}</button>}
      {!messages.length && !loading && <div className="chat-welcome"><span><Bot size={38} /></span><h2>Bạn đang tìm sản phẩm nào?</h2><p>Tôi có thể gợi ý theo môn thể thao, nhu cầu, thương hiệu và mức giá.</p><div className="chat-prompts">{['Giày chạy bộ dưới 1 triệu', 'Tư vấn dụng cụ tập tại nhà', 'Tìm sản phẩm của Nike'].map(prompt => <button key={prompt} disabled={busy} onClick={() => { setInput(prompt); textarea.current?.focus(); }}>{prompt}</button>)}</div></div>}
      {messages.map(turn => <article key={turn.id} className={`chat-turn ${turn.sender === 'USER' ? 'user' : 'assistant'}`}><span className="chat-sender">{turn.sender === 'USER' ? 'Bạn' : 'APEX AI'}</span><p className="chat-bubble">{turn.message}</p>
        {turn.sender === 'ASSISTANT' && Array.isArray(turn.products) && turn.products.length > 0 && <div className="chat-products">{turn.products.map(product => <ChatProduct key={product.id} product={product} user={user} />)}</div>}
      </article>)}
      {pendingQuestion && <article className="chat-turn user"><span className="chat-sender">Bạn</span><p className="chat-bubble">{pendingQuestion}</p></article>}
      {busy && <p role="status" className="chat-thinking"><Bot size={18} /> Đang tìm sản phẩm phù hợp...</p>}
    </div>
    {error && <p role="alert" className="chat-error">{error}</p>}{storageError && <p role="alert" className="chat-error">{storageError}</p>}
    <form onSubmit={send} className="chat-composer"><label className="chat-input-label"><span className="sr-only">Câu hỏi cho AI</span><textarea ref={textarea} value={input} maxLength={1000} rows={2} placeholder="Bạn cần tìm gì? Ví dụ: giày chạy bộ dưới 1 triệu..." onChange={event => setInput(event.target.value)} disabled={busy} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form.requestSubmit(); } }} /></label><button type="submit" disabled={!input.trim() || busy || loading || historyBusy} aria-label="Gửi câu hỏi"><Send size={22} /></button><small>{input.length}/1000 · Thông tin sản phẩm có thể thay đổi. Nội dung được xử lý bởi Gemini.</small></form>
  </section>;
}

function ChatProduct({ product, user }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const add = async () => {
    if (busy) return;
    setBusy(true); setNotice(''); setError('');
    try {
      if (user) await addToCart({ productId: product.id, quantity: 1 });
      else addToGuestCart({ ...product, status: 'ACTIVE' });
      setNotice('Đã thêm vào giỏ.'); window.dispatchEvent(new Event('cart:changed'));
    } catch (error) { setError(apiError(error)); }
    finally { setBusy(false); }
  };
  return <article className="chat-product">
    <Link to={`/product/${encodeURIComponent(product.id)}`}>{product.imageUrls?.[0] ? <img src={product.imageUrls[0]} alt={product.name} /> : <div className="chat-product-placeholder"><ShoppingBag size={34} /></div>}</Link>
    <div><p className="chat-product-brand">{product.brand}</p><Link className="chat-product-name" to={`/product/${encodeURIComponent(product.id)}`}>{product.name}</Link><strong className="chat-product-price">{money(product.price)}</strong><p>{product.reason}</p>
      <button className="commerce-button" type="button" disabled={busy || product.stockQuantity <= 0} onClick={add}><ShoppingBag size={18} />{busy ? 'Đang thêm...' : 'Thêm vào giỏ'}</button>
      {notice && <p role="status" className="order-paid">{notice} <Link to="/cart">Xem giỏ →</Link></p>}{error && <p role="alert" className="chat-error">{error}</p>}
    </div>
  </article>;
}
