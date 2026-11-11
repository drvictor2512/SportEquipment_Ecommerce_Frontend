import { useEffect, useState, useRef } from 'react';
import {
  User,
  Shield,
  ShoppingBag,
  ChevronRight,
  LogOut,
  Lock,
  Phone,
  Upload,
  Save,
  Eye,
  Check,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { clearTokens } from '../../api/apiClient';
import DefaultUserAvatar from '../../components/DefaultUserAvatar';
import { Link, useNavigate } from 'react-router-dom';
import { getMe, updatePassword, updateProfile } from '../../api/accountApi';

// Lấy thông báo lỗi từ response của backend (nếu có)
const getErrorMessage = (e, fallback) =>
  e?.response?.data?.message || e?.response?.data?.error || fallback;

// Hộp thông báo thành công / lỗi
function Notice({ notice }) {
  if (!notice) return null;
  const style =
    notice.type === 'success'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';
  return (
    <div className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${style}`}>
      {notice.text}
    </div>
  );
}

export default function ProfilePage() {
  const { signOut, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('personal');

  const [account, setAccount] = useState(null);

  // ===== Form thông tin cá nhân =====
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '', address: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileNotice, setProfileNotice] = useState(null);
  const fileInputRef = useRef(null);
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);

    const MAX_AVATAR_SIZE = 5 * 1024 * 1024; // 5MB
    const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png'];

  // ===== Form đổi mật khẩu =====
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRePassword, setnewrePassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState(null);

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showNewRePassword, setShowNewRePassword] = useState(false);

  // Các điều kiện Regex
  const hasLength = newPassword.length >= 8;
  const hasNumber = /\d/.test(newPassword);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);

  // Tính số lượng tiêu chí đạt được (0 đến 3)
  const passedCriteriaCount = [hasLength, hasNumber, hasSpecialChar].filter(Boolean).length;

  const getPasswordStrength = () => {
    if (passedCriteriaCount === 3) return { text: 'Mạnh (Tối ưu)', color: 'text-emerald-600' };
    if (passedCriteriaCount === 2) return { text: 'Trung bình', color: 'text-amber-600' };
    return { text: 'Yếu', color: 'text-rose-600' };
  };
  const strengthInfo = getPasswordStrength();

  const passwordsMismatch = newRePassword !== '' && newPassword !== newRePassword;
  const passwordTooLong = new TextEncoder().encode(newPassword).length > 72;
  const canSubmitPassword =
    !!password.trim() &&
    !!newPassword.trim() &&
    !!newRePassword &&
    newPassword === newRePassword &&
    hasLength &&
    !passwordTooLong &&
    !passwordSaving;

  // ===== Lấy thông tin tài khoản =====
  const fetchAccount = async () => {
    try {
      const res = await getMe();
      setAccount(res);
      return res;
    } catch (e) {
      console.error('Get account failed:', e);
    }
  };

  useEffect(() => {
    fetchAccount();
  }, []);

  // Đồng bộ dữ liệu account vào form mỗi khi account thay đổi
  useEffect(() => {
    if (account) {
      setProfileForm({
        fullName: account.fullName || '',
        phone: account.phone || '',
        address: account.address || ''
      });
    }
  }, [account]);

  useEffect(() => {
    return () => {
        if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
    }, [avatarPreview]);

    const handleProfileChange = (field) => (e) => {
        setProfileForm((prev) => ({ ...prev, [field]: e.target.value }));
        setProfileNotice(null);
    };

  // ===== Cập nhật hồ sơ =====
    const handleSelectAvatar = (e) => {
        const file = e.target.files?.[0];
        e.target.value = ''; // cho phép chọn lại cùng một file
        if (!file) return;

        if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
            setProfileNotice({ type: 'error', text: 'Chỉ chấp nhận ảnh JPG hoặc PNG.' });
            return;
        }
        if (file.size > MAX_AVATAR_SIZE) {
            setProfileNotice({ type: 'error', text: 'Ảnh không được vượt quá 5MB.' });
            return;
        }

        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
        setProfileNotice(null);
        setActiveTab('personal'); // ảnh được lưu cùng form hồ sơ
        };

  const handleSaveProfile = async () => {
    const fullName = profileForm.fullName.trim();

    if (!fullName) {
        setProfileNotice({
            type: 'error',
            text: 'Họ và tên không được để trống.'
        });
        return;
    }

    const formData = new FormData();
    formData.append('fullName', fullName);
    formData.append('phone', profileForm.phone.trim());
    formData.append('address', profileForm.address.trim());
    if (avatarFile) {
    formData.append('avatar', avatarFile);
    }

    setProfileSaving(true);
    setProfileNotice(null);

    try {
        const response = await updateProfile(formData);
        const profile = response.data?.data;
        if (!profile?.id) throw new Error('Máy chủ không trả về hồ sơ hợp lệ.');
        setAccount(profile);
        updateUserProfile(profile);

        setAvatarFile(null);
        setAvatarPreview(null);

        setProfileNotice({ type: 'success', text: 'Cập nhật thông tin thành công.' });
    } catch (e) {
        console.error('Update profile failed:', e);

        setProfileNotice({
            type: 'error',
            text: getErrorMessage(e, 'Cập nhật thông tin thất bại.')
        });
    } finally {
        setProfileSaving(false);
    }
    };

  // ===== Đổi mật khẩu =====
  const handleUpdatePassword = async () => {
    if (!canSubmitPassword) return;

    setPasswordSaving(true);
    setPasswordNotice(null);

    try {
        await updatePassword({
            oldPassword: password,
            newPassword: newPassword,
            confirmPassword: newRePassword
        });

        // Xóa các token đã bị Backend thu hồi
        clearTokens();

        // Xóa dữ liệu mật khẩu trên form
        setPassword('');
        setNewPassword('');
        setnewrePassword('');

        setPasswordNotice({
            type: 'success',
            text: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.'
        });

        // Chuyển về trang đăng nhập
        navigate('/login', {
            replace: true,
            state: {
                email: account?.email || '',
                message: 'Mật khẩu đã được thay đổi. Vui lòng đăng nhập lại.'
            }
        });

    } catch (e) {
        console.error('Update password failed:', e);

        setPasswordNotice({
            type: 'error',
            text: getErrorMessage(
                e,
                'Đổi mật khẩu thất bại. Vui lòng kiểm tra mật khẩu hiện tại.'
            )
        });
    } finally {
        setPasswordSaving(false);
    }
    };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch {
      /* Xử lý lỗi đăng xuất nếu cần */
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="flex flex-col gap-6 md:flex-row">
        {/* Left Sidebar */}
        <div className="w-full md:w-80 shrink-0">
          {/* Avatar & User Info Card */}
          <div className="mb-6 flex flex-col items-center rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
            <div className="relative mb-4">
            {avatarPreview || account?.avatar ? (
                <img
                src={avatarPreview || account.avatar}
                alt={account?.fullName || 'Ảnh đại diện'}
                className="h-24 w-24 rounded-full object-cover border-2 border-blue-500"
                />
            ) : (
                <DefaultUserAvatar name={account?.fullName} size="xl" />
            )}
            </div>

            <div className="flex items-center space-x-1">
              <h2 className="text-xl font-bold text-slate-900">
                {account?.fullName || 'John Smith'}
              </h2>
            </div>
            <p className="mb-3 text-sm text-slate-500">
              {account?.email || 'example@email.com'}
            </p>

            {account?.role === 'ADMIN' ? (
              <span className="mb-4 inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600">
                Người quản trị
              </span>
            ) : (
              <span className="mb-4 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                Khách hàng
              </span>
            )}

            <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={handleSelectAvatar}
            />

            <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-50 py-3 text-sm font-semibold text-blue-600 hover:bg-blue-100 transition"
            >
            <Upload className="h-4 w-4" /> Tải ảnh mới lên
            </button>

            {avatarFile ? (
            <p className="mt-2 text-center text-xs text-blue-600">
                Đã chọn: {avatarFile.name} — nhấn "Lưu thay đổi hồ sơ" để áp dụng
            </p>
            ) : (
            <p className="mt-2 text-center text-xs text-slate-400">JPG, PNG TỐI ĐA 5MB</p>
            )}
          </div>

          {/* Navigation Menu */}
          <div className="rounded-2xl bg-white p-2 shadow-sm border border-slate-100 space-y-1">
            <button
              onClick={() => setActiveTab('personal')}
              className={`w-full flex items-center justify-between rounded-xl p-3.5 transition ${
                activeTab === 'personal' ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5" />
                <span className="text-base font-semibold">Thông tin cá nhân</span>
              </div>
              <ChevronRight className="h-5 w-5" />
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`w-full flex items-center justify-between rounded-xl p-3.5 transition ${
                activeTab === 'security' ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Shield className="h-5 w-5" />
                <span className="text-base font-semibold">Thay đổi mật khẩu</span>
              </div>
              <ChevronRight className="h-5 w-5" />
            </button>

            <Link to="/orders" className="w-full">
              <button className="w-full flex items-center justify-between rounded-xl p-3.5 text-slate-700 hover:bg-slate-50 transition">
                <div className="flex items-center space-x-3">
                  <ShoppingBag className="h-5 w-5" />
                  <span className="text-base font-medium">Lịch sử đơn hàng</span>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-400" />
              </button>
            </Link>

            <div className="my-2 h-px bg-slate-100" />

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-between rounded-xl p-3.5 text-rose-500 hover:bg-rose-50 transition"
            >
              <div className="flex items-center space-x-3">
                <LogOut className="h-5 w-5" />
                <span className="text-base font-semibold">Đăng xuất</span>
              </div>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 space-y-6">
          {/* Personal Information Card */}
          {activeTab === 'personal' && (
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <div className="mb-6 flex items-start justify-between">
                <h3 className="text-xl font-bold text-slate-900">Thông tin cá nhân</h3>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="mb-1 flex justify-between">
                      <label className="text-sm font-medium text-slate-700">Họ và tên</label>
                      <span className="text-xs font-semibold text-slate-400">BẮT BUỘC</span>
                    </div>
                    <div className="flex items-center rounded-xl bg-slate-50 px-3.5 py-3 border border-slate-200 focus-within:border-blue-500">
                      <input
                        type="text"
                        className="w-full bg-transparent text-base text-slate-800 outline-none"
                        value={profileForm.fullName}
                        onChange={handleProfileChange('fullName')}
                      />
                      <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between">
                      <label className="text-sm font-medium text-slate-700">Số điện thoại</label>
                      <span className="text-xs font-semibold text-slate-400">NHẬN SMS THÔNG BÁO</span>
                    </div>
                    <div className="flex items-center rounded-xl bg-slate-50 px-3.5 py-3 border border-slate-200 focus-within:border-blue-500">
                      <input
                        type="text"
                        className="w-full bg-transparent text-base text-slate-800 outline-none"
                        value={profileForm.phone}
                        onChange={handleProfileChange('phone')}
                      />
                      <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between">
                    <label className="text-sm font-medium text-slate-700">Địa chỉ Email đã đăng ký</label>
                  </div>
                  <div className="flex items-center rounded-xl bg-gray-300 px-3.5 py-3 border border-slate-200">
                    <input
                      type="email"
                      className="w-full bg-transparent text-base text-slate-800 outline-none"
                      value={account?.email || ''}
                      disabled
                      readOnly
                    />
                  </div>
                  <p className="mt-1 text-xs text-amber-600">
                    Liên hệ bộ phận hỗ trợ bảo mật để thay đổi email chính.
                  </p>
                </div>

                <div>
                  <div className="mb-1 flex justify-between">
                    <label className="text-sm font-medium text-slate-700">Địa chỉ giao hàng mặc định</label>
                    <span className="text-xs font-semibold text-slate-400">GIAO HÀNG TRONG NƯỚC</span>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-3.5 py-3 border border-slate-200 focus-within:border-blue-500">
                    <input
                      type="text"
                      className="w-full bg-transparent text-base text-slate-800 outline-none"
                      value={profileForm.address}
                      onChange={handleProfileChange('address')}
                    />
                  </div>
                </div>
              </div>

              <Notice notice={profileNotice} />

              {/* Action Bar */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <button
                  onClick={handleSaveProfile}
                  disabled={profileSaving}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-base font-semibold text-white hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {profileSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {profileSaving ? 'Đang lưu...' : 'Lưu thay đổi hồ sơ'}
                </button>
              </div>
            </div>
          )}

          {/* Security & Credentials Card */}
          {activeTab === 'security' && (
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Bảo mật & Thông tin xác thực</h3>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Cập nhật mật khẩu và quản lý thông tin xác thực trên tất cả các phiên đăng nhập di động.
                  </p>
                </div>
                <Shield className="h-5 w-5 text-blue-600" />
              </div>

              <div className="space-y-4">
                <div>
                  <div className="mb-1 flex justify-between">
                    <label className="text-sm font-medium text-slate-700">Mật khẩu chính hiện tại</label>
                    <button type="button" className="text-sm font-semibold text-blue-600 hover:underline">
                      Quên mật khẩu chính?
                    </button>
                  </div>
                  <div className="flex items-center rounded-xl bg-slate-50 px-3.5 py-3 border border-slate-200 focus-within:border-blue-500">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="w-full bg-transparent text-base text-slate-800 outline-none"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setPasswordNotice(null);
                      }}
                      autoComplete="current-password"
                    />
                    <Eye
                      className={`h-4 w-4 cursor-pointer transition ${showPassword ? 'text-blue-600' : 'text-slate-400'}`}
                      onClick={() => setShowPassword(!showPassword)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Mật khẩu mới</label>
                    <div className="flex items-center rounded-xl bg-slate-50 px-3.5 py-3 border border-slate-200 focus-within:border-blue-500">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        className="w-full bg-transparent text-base text-slate-800 outline-none"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          setPasswordNotice(null);
                        }}
                        autoComplete="new-password"
                      />
                      <Eye
                        className={`h-4 w-4 cursor-pointer transition ${showNewPassword ? 'text-blue-600' : 'text-slate-400'}`}
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Xác nhận mật khẩu mới</label>
                    <div
                      className={`flex items-center rounded-xl bg-slate-50 px-3.5 py-3 border focus-within:border-blue-500 ${
                        passwordsMismatch ? 'border-rose-400' : 'border-slate-200'
                      }`}
                    >
                      <input
                        type={showNewRePassword ? 'text' : 'password'}
                        className="w-full bg-transparent text-base text-slate-800 outline-none"
                        value={newRePassword}
                        onChange={(e) => {
                          setnewrePassword(e.target.value);
                          setPasswordNotice(null);
                        }}
                        autoComplete="new-password"
                      />
                      <Eye
                        className={`h-4 w-4 cursor-pointer transition ${showNewRePassword ? 'text-blue-600' : 'text-slate-400'}`}
                        onClick={() => setShowNewRePassword(!showNewRePassword)}
                      />
                    </div>
                    {passwordsMismatch && (
                      <p className="mt-1 text-xs text-rose-600">Mật khẩu xác nhận không khớp.</p>
                    )}
                  </div>
                </div>

                {/* Password Strength Progress */}
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200">
                  <div className="mb-2 flex justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase">PHÂN TÍCH ĐỘ MẠNH MẬT KHẨU</span>
                    <span className={`text-xs font-bold ${strengthInfo.color}`}>{strengthInfo.text}</span>
                  </div>

                  <div className="mb-3 flex space-x-2">
                    <div className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${passedCriteriaCount >= 1 ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
                    <div className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${passedCriteriaCount >= 2 ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
                    <div className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${passedCriteriaCount >= 3 ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
                    <div className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${passedCriteriaCount === 3 ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs font-medium">
                    <span className={`flex items-center gap-1 ${hasLength ? 'text-emerald-600' : 'text-slate-400'}`}>
                      <Check className={`h-3 w-3 ${hasLength ? 'opacity-100' : 'opacity-40'}`} /> Từ 8 ký tự trở lên
                    </span>
                    <span className={`flex items-center gap-1 ${hasNumber ? 'text-emerald-600' : 'text-slate-400'}`}>
                      <Check className={`h-3 w-3 ${hasNumber ? 'opacity-100' : 'opacity-40'}`} /> Chứa chữ số
                    </span>
                    <span className={`flex items-center gap-1 ${hasSpecialChar ? 'text-emerald-600' : 'text-slate-400'}`}>
                      <Check className={`h-3 w-3 ${hasSpecialChar ? 'opacity-100' : 'opacity-40'}`} /> Ký tự đặc biệt (#,$,!)
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-slate-500">Bắt buộc ít nhất 8 ký tự. Chữ số và ký tự đặc biệt giúp mật khẩu mạnh hơn.</p>
                  {passwordTooLong && <p role="alert" className="mt-2 text-xs text-rose-600">Mật khẩu vượt quá 72 byte. Vui lòng dùng mật khẩu ngắn hơn.</p>}
                </div>
              </div>

              <Notice notice={passwordNotice} />

              {/* Bottom Security Action */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <button
                  onClick={handleUpdatePassword}
                  disabled={!canSubmitPassword}
                  className={`flex items-center gap-2 rounded-xl px-5 py-3 text-base font-semibold text-white transition ${
                    !canSubmitPassword
                      ? 'bg-slate-400 cursor-not-allowed opacity-60'
                      : 'bg-slate-900 hover:bg-slate-800'
                  }`}
                >
                  {passwordSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Shield className="h-4 w-4" />
                  )}
                  {passwordSaving ? 'Đang cập nhật...' : 'Cập nhật thông tin bảo mật'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
