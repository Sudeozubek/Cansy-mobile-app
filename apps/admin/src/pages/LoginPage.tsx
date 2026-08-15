import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AdminSessionInfo } from '@cansy/shared-types';
import { ApiRequestError, adminApiRequest, loginAdmin } from '../lib/api';
import { clearSession, isAuthenticated, setTokens } from '../lib/auth';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [checkingSession, setCheckingSession] = useState(isAuthenticated());

  useEffect(() => {
    if (!isAuthenticated()) {
      setCheckingSession(false);
      return;
    }

    void adminApiRequest<AdminSessionInfo>('/admin/session')
      .then((session) => {
        if (session.role === 'admin' || session.role === 'support') {
          navigate('/', { replace: true });
          return;
        }
        clearSession();
      })
      .catch(() => {
        clearSession();
      })
      .finally(() => {
        setCheckingSession(false);
      });
  }, [navigate]);

  if (checkingSession) {
    return (
      <div className="login-page">
        <p className="muted">Oturum doğrulanıyor…</p>
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const auth = await loginAdmin(email, password);
      setTokens(auth.tokens.accessToken, auth.tokens.refreshToken);

      const session = await adminApiRequest<AdminSessionInfo>('/admin/session');

      if (session.role !== 'admin' && session.role !== 'support') {
        clearSession();
        setError('Bu hesabın admin paneline erişimi yok.');
        return;
      }

      navigate('/');
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError('Giriş yapılamadı.');
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="login-page">
      <div className="card login-card">
        <h1 className="page-title">Cansy Admin</h1>
        <p className="muted" style={{ marginTop: -8, marginBottom: 20 }}>
          İç operasyon paneli — admin veya support hesabı gerekir.
        </p>
        <form onSubmit={(event) => void handleSubmit(event)}>
          <label className="field">
            E-posta
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="field">
            Şifre
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {error ? <p className="error-text">{error}</p> : null}
          <button type="submit" className="btn btn-primary" disabled={pending} style={{ width: '100%' }}>
            {pending ? 'Giriş yapılıyor…' : 'Giriş yap'}
          </button>
        </form>
      </div>
    </div>
  );
}
