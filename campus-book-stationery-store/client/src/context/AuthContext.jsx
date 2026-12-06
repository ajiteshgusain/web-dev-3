import { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('campus_store_auth');
    return saved ? JSON.parse(saved) : null;
  });
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Sync cart item count from backend whenever user logs in
  const refreshCartCount = async () => {
    if (!user) {
      setCartCount(0);
      return;
    }
    try {
      const { data } = await api.get('/cart');
      const count = data.items.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
    } catch {
      setCartCount(0);
    }
  };

  useEffect(() => {
    refreshCartCount();
  }, [user]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('campus_store_auth', JSON.stringify(data));
    setUser(data);
    showToast(`Welcome back, ${data.name}!`);
    return data;
  };

  const register = async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    localStorage.setItem('campus_store_auth', JSON.stringify(data));
    setUser(data);
    showToast('Account created successfully!');
    return data;
  };

  const updateUserSession = (updatedData) => {
    localStorage.setItem('campus_store_auth', JSON.stringify(updatedData));
    setUser(updatedData);
  };

  const logout = () => {
    localStorage.removeItem('campus_store_auth');
    setUser(null);
    setCartCount(0);
    showToast('Logged out successfully', 'info');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateUserSession,
        cartCount,
        refreshCartCount,
        toast,
        showToast,
        clearToast: () => setToast(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
