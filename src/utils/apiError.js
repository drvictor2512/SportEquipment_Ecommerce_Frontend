export function apiError(error, fallback = 'Không thể thực hiện yêu cầu. Vui lòng thử lại.') {
  const details = error.response?.data?.errors;
  return details && Object.keys(details).length
    ? Object.values(details).join(' ')
    : error.response?.data?.message || error.message || fallback;
}
