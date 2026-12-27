import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ipo_nexa_token');
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .getMe()
      .then((res) => setUser(res.user))
      .catch(() => {
        localStorage.removeItem('ipo_nexa_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem('ipo_nexa_token', res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (name, email, password) => {
    const res = await authApi.register({ name, email, password });
    localStorage.setItem('ipo_nexa_token', res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('ipo_nexa_token');
    setUser(null);
  };

  const toggleWatchlist = async (ipoId) => {
    const res = await authApi.toggleWatchlist(ipoId);
    setUser((prev) => (prev ? { ...prev, watchlist: res.watchlist } : prev));
    return res;
  };

  const isInWatchlist = (ipoId) => {
    if (!user?.watchlist) return false;
    return user.watchlist.some((item) => (typeof item === 'string' ? item === ipoId : item._id === ipoId));
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, toggleWatchlist, isInWatchlist }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
