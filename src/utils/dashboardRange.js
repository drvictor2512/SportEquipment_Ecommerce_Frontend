// The API uses UTC dates and excludes the end date.
export function dashboardRange(filter, now = new Date()) {
  if (filter === 'all') return { allTime: true };
  if (!['7days', '30days'].includes(filter)) throw new Error('Khoảng thống kê không hợp lệ.');
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const from = new Date(today);
  from.setUTCDate(from.getUTCDate() - (filter === '30days' ? 29 : 6));
  const to = new Date(today);
  to.setUTCDate(to.getUTCDate() + 1);
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
}
