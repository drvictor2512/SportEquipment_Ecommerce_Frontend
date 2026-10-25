import { Link } from 'react-router-dom';

export default function Footer() {
  return <footer className="border-t border-slate-200 bg-white px-6 py-10 text-sm text-slate-500">
    <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2">
      <div>
        <p className="mb-3 text-3xl font-black text-slate-900">APEXSPORT</p>
        <p className='text-base'>Khám phá quần áo, giày và dụng cụ thể thao để tự tin trong mỗi buổi tập.</p>
      </div>

      <nav aria-label="Liên kết cuối trang" className="flex flex-wrap items-start gap-10 text-base">
        <Link to="/">Trang chủ</Link>
        <Link to="/catalog">Sản phẩm</Link>
        <Link to="/login">Đăng nhập</Link>
        <Link to="/register">Đăng ký</Link>
      </nav>

    </div>
    <p className="mx-auto mt-8 max-w-7xl border-t border-slate-100 pt-5 text-base">© {new Date().getFullYear()} ApexSport. Bảo lưu mọi quyền.</p>
  </footer>;
}
