export function reviewAuthorName(review, currentUser) {
  const name = review.authorName?.trim();
  if (name) return name;
  if (currentUser?.id === review.userId && currentUser.fullName?.trim()) return currentUser.fullName.trim();
  return 'Người dùng chưa cập nhật tên';
}

export function reviewAuthorInitials(name) {
  return name.trim().split(/\s+/).slice(-2).map(part => Array.from(part)[0]).join('').toLocaleUpperCase('vi');
}
