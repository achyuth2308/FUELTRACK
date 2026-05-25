import { createContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('fueltracks_token');
    if (!token) {
      setLoading(false);
      return;
    }

    authApi.me()
      .then((response) => setUser(response.data.data))
      .catch(() => {
        localStorage.removeItem('fueltracks_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async login(email, password) {
      const response = await authApi.login({ email, password });
      const payload = response.data.data;
      localStorage.setItem('fueltracks_token', payload.token);
      setUser(payload.user);
      return payload.user;
    },
    logout() {
      localStorage.removeItem('fueltracks_token');
      setUser(null);
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
