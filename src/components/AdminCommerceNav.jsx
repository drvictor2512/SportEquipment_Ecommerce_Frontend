import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, FolderTree, Tag, ShoppingBag, MessageSquareCheck, Users, Store } from 'lucide-react';

export const adminLinks = [
  { to: '/admin', title: 'Bảng điều khiển', icon: LayoutDashboard },
  { to: '/admin/products', title: 'Sản phẩm', icon: Package },
  { to: '/admin/categories', title: 'Danh mục', icon: FolderTree },
  { to: '/admin/coupons', title: 'Mã giảm giá', icon: Tag },
  { to: '/admin/orders', title: 'Đơn hàng', icon: ShoppingBag },
  { to: '/admin/reviews', title: 'Kiểm duyệt đánh giá', icon: MessageSquareCheck },
  { to: '/admin/access', title: 'Quyền & khóa tài khoản', icon: Users },
];

export default function AdminCommerceNav() {
  return <aside className="admin-sidebar">
    <NavLink to="/admin" className="admin-brand"><span className="admin-brand-mark">A</span><span className="admin-brand-copy"><strong>ApexSport</strong><small>TRANG QUẢN TRỊ</small></span></NavLink>
    <nav aria-label="Điều hướng quản trị">{adminLinks.map(({ to, title, icon: Icon }) =>
      <NavLink key={to} to={to} end={to === '/admin'} className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}><Icon size={19} /><span>{title}</span></NavLink>
    )}</nav>
    <NavLink to="/" className="admin-store-link"><Store size={18} /> Xem cửa hàng</NavLink>
  </aside>;
}
