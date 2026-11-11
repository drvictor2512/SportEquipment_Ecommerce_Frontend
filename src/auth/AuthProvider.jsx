import { useCallback, useEffect, useRef, useState } from 'react';
import apiClient, { clearTokens, getAccessToken, getRefreshToken } from '../api/apiClient';
import { login, logout } from '../api/authApi';
import { mergeGuestCart } from '../utils/cartMerge';
import { AuthContext } from './useAuth';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cartMergeNotice, setCartMergeNotice] = useState('');
  const generation = useRef(0);
  const updateUserProfile = useCallback((profile) => {
    setUser(current => current && profile?.id === current.id ? {
      ...current,
      fullName: profile.fullName,
      avatar: profile.avatar,
      phone: profile.phone,
      address: profile.address,
      updatedAt: profile.updatedAt,
    } : current);
  }, []);
  const reloadSession = useCallback(async () => {
    const current = ++generation.current;
    setLoading(true);
    setError('');
    try {
      if (!getAccessToken() && !getRefreshToken()) { setUser(null); return; }
      const response = await apiClient.get('/api/users/me');
      if (current === generation.current) setUser(response.data.data);
    } catch (err) {
      if (current !== generation.current) return;
      setUser(null);
      if ([401, 403, 404].includes(err.response?.status)) clearTokens();
      else setError('Không thể kiểm tra phiên đăng nhập. Vui lòng thử lại.');
    } finally {
      if (current === generation.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const expired = () => { generation.current++; setUser(null); setError(''); setLoading(false); };
    const storageChanged = (event) => {
      if (event.key === null || ['accessToken', 'refreshToken'].includes(event.key)) reloadSession();
    };
    window.addEventListener('auth:expired', expired);
    window.addEventListener('storage', storageChanged);
    // StrictMode replays effects; start only one initial token refresh.
    const timer = setTimeout(reloadSession, 0);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('auth:expired', expired);
      window.removeEventListener('storage', storageChanged);
    };
  }, [reloadSession]);

  const signIn = async (credentials) => {
    generation.current++;
    const response = await login(credentials);
    const authenticatedUser = response.data?.data?.user;
    if (!authenticatedUser || !['ADMIN', 'USER'].includes(authenticatedUser.role)) {
      clearTokens();
      throw new Error('Thông tin tài khoản không hợp lệ.');
    }
    try { setCartMergeNotice(await mergeGuestCart(authenticatedUser.id)); }
    catch { setCartMergeNotice('Chưa chuyển được giỏ tạm. Vui lòng kiểm tra trong giỏ hàng.'); }
    setUser(authenticatedUser);
    setError('');
    setLoading(false);
    return authenticatedUser;
  };
  const signOut = async () => {
    generation.current++;
    try { await logout(); }
    finally { setUser(null); setError(''); }
  };
  return <AuthContext.Provider value={{ user, isAdmin: user?.role === 'ADMIN', loading, error, reloadSession, updateUserProfile, signIn, signOut, cartMergeNotice }}>{children}</AuthContext.Provider>;
}
