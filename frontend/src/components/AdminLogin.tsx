import { useEffect, useState } from 'react';
import { loginAdmin } from '../api/client';
import { LoadingSpinner } from './LoadingSpinner';

const TOKEN_KEY = 'admin_token';

interface AdminLoginProps {
  onLogin: (token: string) => void;
  onLogout: () => void;
  isLoggedIn: boolean;
}

export function AdminLogin({ onLogin, onLogout, isLoggedIn }: AdminLoginProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = await loginAdmin(username, password);
      localStorage.setItem(TOKEN_KEY, token);
      onLogin(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    onLogout();
  };

  if (isLoggedIn) {
    return (
      <div className="admin-panel">
        <span className="admin-badge">Админ</span>
        <button type="button" onClick={handleLogout}>
          Выйти
        </button>
      </div>
    );
  }

  return (
    <form className="admin-login" onSubmit={handleSubmit}>
      <h3>Вход администратора</h3>
      <div className="form-row">
        <input
          type="text"
          placeholder="Логин"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
        />
        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
        <button type="submit" disabled={loading}>
          {loading ? (
            <>
              <LoadingSpinner size="sm" />
              Вход...
            </>
          ) : (
            'Войти'
          )}
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}
    </form>
  );
}

export function useAdminToken(): [string | null, (token: string | null) => void] {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, [token]);

  return [token, setToken];
}
