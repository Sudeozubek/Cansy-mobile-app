import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { AdminUserDetail } from '@cansy/shared-types';
import { apiRequest } from '../lib/api';
import { getAccessToken } from '../lib/auth';

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    const detail = await apiRequest<AdminUserDetail>(`/admin/users/${id}`, {
      token: getAccessToken(),
    });
    setUser(detail);
  }, [id]);

  useEffect(() => {
    void load().catch(() => setError('Kullanıcı detayı yüklenemedi.'));
  }, [load]);

  async function runAction(path: string) {
    if (!id) return;
    setPending(true);
    setError(null);
    try {
      await apiRequest<AdminUserDetail>(path, {
        method: 'POST',
        token: getAccessToken(),
      });
      await load();
    } catch {
      setError('İşlem başarısız.');
    } finally {
      setPending(false);
    }
  }

  if (!user) {
    return <p className="muted">{error ?? 'Yükleniyor…'}</p>;
  }

  return (
    <>
      <p className="muted">
        <Link to="/users">← Kullanıcılar</Link>
      </p>
      <h1 className="page-title">{user.email}</h1>
      <div className="card">
        <div className="detail-grid">
          <div className="detail-item">
            <label>Durum</label>
            <div>{user.status}</div>
          </div>
          <div className="detail-item">
            <label>Rol</label>
            <div>{user.role}</div>
          </div>
          <div className="detail-item">
            <label>Kayıt</label>
            <div>{new Date(user.createdAt).toLocaleString('tr-TR')}</div>
          </div>
          <div className="detail-item">
            <label>Son giriş</label>
            <div>{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString('tr-TR') : '—'}</div>
          </div>
          <div className="detail-item">
            <label>Son görülme</label>
            <div>{user.lastSeenAt ? new Date(user.lastSeenAt).toLocaleString('tr-TR') : '—'}</div>
          </div>
          <div className="detail-item">
            <label>Giriş sayısı</label>
            <div>{user.loginCount}</div>
          </div>
          <div className="detail-item">
            <label>Abonelik</label>
            <div>{user.subscriptionCount}</div>
          </div>
          <div className="detail-item">
            <label>Timezone</label>
            <div>{user.timezone}</div>
          </div>
        </div>
        {error ? <p className="error-text">{error}</p> : null}
        <div className="btn-row">
          {user.status === 'active' ? (
            <button
              type="button"
              className="btn btn-danger"
              disabled={pending}
              onClick={() => void runAction(`/admin/users/${id}/suspend`)}
            >
              Askıya al
            </button>
          ) : null}
          {user.status === 'suspended' ? (
            <button
              type="button"
              className="btn btn-secondary"
              disabled={pending}
              onClick={() => void runAction(`/admin/users/${id}/unsuspend`)}
            >
              Askıyı kaldır
            </button>
          ) : null}
          {user.status === 'deleted' ? (
            <button
              type="button"
              className="btn btn-secondary"
              disabled={pending}
              onClick={() => void runAction(`/admin/users/${id}/restore`)}
            >
              Geri yükle
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn-secondary"
            disabled={pending}
            onClick={() => void runAction(`/admin/users/${id}/reset-onboarding`)}
          >
            Onboarding sıfırla
          </button>
        </div>
      </div>
    </>
  );
}
