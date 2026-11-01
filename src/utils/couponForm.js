export function backendDate(value) {
  if (!value) return null;
  return new Date(/(?:Z|[+-]\d{2}:\d{2})$/.test(value) ? value : value + 'Z');
}

export function localDateInput(value) {
  const date = value instanceof Date ? value : backendDate(value);
  if (!date || Number.isNaN(date.getTime())) return '';
  const pad = value => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function couponPayload(form, current) {
  const code = form.code.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{1,64}$/.test(code)) throw new Error('Mã gồm 1–64 ký tự chữ, số, dấu gạch ngang hoặc gạch dưới.');
  const money = (value, label, optional = false) => {
    if (value === '' || value == null) { if (optional) return null; throw new Error(`Vui lòng nhập ${label}.`); }
    if (!/^\d{1,15}(?:\.\d{1,4})?$/.test(String(value))) throw new Error(`${label} không hợp lệ (tối đa 4 số thập phân).`);
    return Number(value);
  };
  const discountValue = money(form.discountValue, 'giá trị giảm');
  const minOrderAmount = money(form.minOrderAmount || '0', 'đơn tối thiểu');
  const maxDiscountAmount = money(form.maxDiscountAmount, 'mức giảm tối đa', true);
  if (discountValue <= 0 || (maxDiscountAmount != null && maxDiscountAmount <= 0)) throw new Error('Mức giảm phải lớn hơn 0.');
  if (form.discountType === 'PERCENT' && (discountValue > 100 || maxDiscountAmount == null))
    throw new Error('Giảm phần trăm phải không quá 100% và có mức giảm tối đa.');
  const usageLimit = Number(form.usageLimit || 0);
  if (!Number.isInteger(usageLimit) || usageLimit < 0 || usageLimit > 2147483647) throw new Error('Lượt sử dụng phải là số nguyên không âm.');
  if (usageLimit > 0 && usageLimit < (current?.usedCount || 0)) throw new Error('Giới hạn không được thấp hơn lượt đã sử dụng.');
  const start = new Date(form.startDate), end = new Date(form.endDate);
  if (!form.startDate || !form.endDate || Number.isNaN(+start) || Number.isNaN(+end) || start >= end)
    throw new Error('Thời gian bắt đầu phải trước thời gian kết thúc.');
  return { code, discountType: form.discountType, discountValue, minOrderAmount, maxDiscountAmount,
    usageLimit, status: form.status, startDate: start.toISOString().slice(0, -1), endDate: end.toISOString().slice(0, -1) };
}

export function couponValidity(coupon, now = Date.now()) {
  if (coupon.status === 'INACTIVE') return 'Tạm ngưng';
  if (+backendDate(coupon.startDate) > now) return 'Chưa bắt đầu';
  if (+backendDate(coupon.endDate) < now) return 'Hết hạn';
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) return 'Hết lượt';
  return 'Đang áp dụng';
}
