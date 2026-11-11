import { Link } from 'react-router-dom';
import { ArrowLeft, Check, KeyRound, ShieldCheck } from 'lucide-react';

export default function PasswordRecoveryLayout({ step, title, description, children }) {
  return <main className="bg-slate-50 px-4 py-10 text-slate-800 sm:px-6 sm:py-14">
    <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg lg:grid-cols-[.85fr_1.15fr]">
      <aside className="hidden flex-col justify-between bg-slate-900 p-10 text-white lg:flex">
        <div><span className="text-sm font-bold tracking-widest text-blue-300">APEXSPORT</span><div className="mb-6 mt-12 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10"><ShieldCheck size={34} className="text-blue-300" /></div><h2 className="text-3xl font-bold leading-tight">Lấy lại quyền truy cập tài khoản</h2><p className="mt-4 leading-relaxed text-slate-300">Xác thực bằng mã gửi đến email và tạo mật khẩu mới để tiếp tục mua sắm.</p></div>
        <p className="mt-12 text-sm leading-relaxed text-slate-400">Chỉ nhập mã xác thực tại trang đặt lại mật khẩu của ApexSport. Giữ mã và mật khẩu của bạn riêng tư.</p>
      </aside>
      <section className="p-6 sm:p-10 lg:p-12">
        <ol aria-label="Các bước lấy lại mật khẩu" className="mb-9 flex gap-6 text-sm font-medium">
          {['Nhận mã xác thực', 'Đặt mật khẩu mới'].map((label, index) => <li key={label} aria-current={step === index + 1 ? 'step' : undefined} className={`flex items-center gap-2 ${step >= index + 1 ? 'text-blue-700' : 'text-slate-400'}`}><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${step >= index + 1 ? 'bg-blue-100' : 'bg-slate-100'}`}>{step > index + 1 ? <Check size={17} /> : index + 1}</span><span>{label}</span></li>)}
        </ol>
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><KeyRound size={25} /></div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mb-7 mt-3 leading-relaxed text-slate-500">{description}</p>
        {children}
        <Link to="/login" className="mt-8 inline-flex min-h-11 items-center gap-2 font-semibold text-blue-600 hover:text-blue-700"><ArrowLeft size={18} /> Quay lại đăng nhập</Link>
      </section>
    </div>
  </main>;
}
