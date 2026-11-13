// These admin screens filter, count and export locally, so load every server page.
// Reject partial/malformed responses instead of showing an empty or truncated list.
export async function readAdminPages(fetchPage) {
  const rows = new Map();
  for (let page = 0; page < 1000; page++) {
    const response = await fetchPage({ page, size: 100 });
    const data = response.data?.data;
    if (!data || !Array.isArray(data.content) || data.page !== page
        || !Number.isInteger(data.totalPages) || data.totalPages < 0
        || typeof data.last !== 'boolean') {
      throw new Error('Dữ liệu phân trang quản trị không hợp lệ. Vui lòng tải lại.');
    }
    for (const row of data.content) {
      if (!row?.id) throw new Error('Dữ liệu quản trị thiếu mã định danh.');
      rows.set(row.id, row);
    }
    if (data.last) return [...rows.values()];
    if (!data.content.length) throw new Error('Danh sách đã thay đổi trong khi tải. Vui lòng tải lại.');
  }
  throw new Error('Danh sách quá lớn để tải toàn bộ. Cần dùng phân trang trên máy chủ.');
}
