import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type {
  AdminPaginatedResponse,
  AdminUserDetail,
  AdminUserLoginEvent,
  AdminUserSession,
  AdminUserSubscription,
} from '@cansy/shared-types';
import { TierBadge } from '../components/TierBadge';
import { adminApiRequest, ApiRequestError } from '../lib/api';
import { useIsAdminActor } from '../lib/hooks/use-is-admin-actor';
import { STATUS_LABELS, statusBadgeClass } from '../lib/labels';

type TabId = 'overview' | 'activity' | 'subscriptions';

function formatDate(value: string | null): string {
  return value ? new Date(value).toLocaleString('tr-TR') : '—';
}

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<TabId>('overview');
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [logins, setLogins] = useState<AdminPaginatedResponse<AdminUserLoginEvent> | null>(null);
  const [sessions, setSessions] = useState<AdminPaginatedResponse<AdminUserSession> | null>(null);
  const [subscriptions, setSubscriptions] = useState<AdminUserSubscription[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const isAdminActor = useIsAdminActor();

  const loadUser = useCallback(async () => {
    if (!id) return;
    const detail = await adminApiRequest<AdminUserDetail>(`/admin/users/${id}`);
    setUser(detail);
  }, [id]);

  const loadActivity = useCallback(async () => {
    if (!id) return;
    const [loginData, sessionData] = await Promise.all([
      adminApiRequest<AdminPaginatedResponse<AdminUserLoginEvent>>(
        `/admin/users/${id}/logins?page=1&pageSize=25`,
      ),
      adminApiRequest<AdminPaginatedResponse<AdminUserSession>>(
        `/admin/users/${id}/sessions?page=1&pageSize=25`,
      ),
    ]);
    setLogins(loginData);
    setSessions(sessionData);
  }, [id]);

  const loadSubscriptions = useCallback(async () => {
    if (!id) return;
    const rows = await adminApiRequest<AdminUserSubscription[]>(`/admin/users/${id}/subscriptions`);
    setSubscriptions(rows);
  }, [id]);

  useEffect(() => {
    void loadUser().catch(() => setError('Kullanıcı detayı yüklenemedi.'));
  }, [loadUser]);

  useEffect(() => {
    if (tab === 'activity' && !logins) {
      void loadActivity().catch(() => setError('Aktivite verisi yüklenemedi.'));
    }
    if (tab === 'subscriptions' && !subscriptions) {
      void loadSubscriptions().catch(() => setError('Abonelikler yüklenemedi.'));
    }
  }, [tab, logins, subscriptions, loadActivity, loadSubscriptions]);

  async function runAction(path: string) {
    if (!id) return;
    setPending(true);
    setError(null);
    try {
      await adminApiRequest<AdminUserDetail>(path, { method: 'POST' });
      await loadUser();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError('İşlem başarısız.');
      }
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

      <div className="tabs">
        <button
          type="button"
          className={`tab${tab === 'overview' ? ' active' : ''}`}
          onClick={() => setTab('overview')}
        >
          Genel
        </button>
        <button
          type="button"
          className={`tab${tab === 'activity' ? ' active' : ''}`}
          onClick={() => setTab('activity')}
        >
          Aktivite
        </button>
        <button
          type="button"
          className={`tab${tab === 'subscriptions' ? ' active' : ''}`}
          onClick={() => setTab('subscriptions')}
        >
          Abonelikler
        </button>
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      {tab === 'overview' ? (
        <div className="card">
          <div className="detail-grid">
            <div className="detail-item">
              <label>Durum</label>
              <div>
                <span className={statusBadgeClass(user.status)}>
                  {STATUS_LABELS[user.status] ?? user.status}
                </span>
              </div>
            </div>
            <div className="detail-item">
              <label>Rol</label>
              <div>{user.role}</div>
            </div>
            <div className="detail-item">
              <label>Kayıt</label>
              <div>{formatDate(user.createdAt)}</div>
            </div>
            <div className="detail-item">
              <label>Son giriş</label>
              <div>{formatDate(user.lastLoginAt)}</div>
            </div>
            <div className="detail-item">
              <label>Son görülme</label>
              <div>{formatDate(user.lastSeenAt)}</div>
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
              <label>Etkileşim tier</label>
              <div>
                <TierBadge tier={user.engagementTier} />
              </div>
            </div>
          <div className="detail-item">
            <label>Timezone</label>
              <div>{user.timezone}</div>
            </div>
            <div className="detail-item">
              <label>Onboarding</label>
              <div>{user.onboardingCompletedAt ? 'Tamamlandı' : 'Bekliyor'}</div>
            </div>
          </div>
          <div className="btn-row">
            {isAdminActor ? (
              <>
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
              </>
            ) : (
              <p className="muted">
                Askıya alma ve benzeri işlemler yalnızca <strong>admin</strong> rolü ile yapılabilir.
              </p>
            )}
          </div>
        </div>
      ) : null}

      {tab === 'activity' ? (
        <div className="stack">
          <div className="card">
            <h2 className="section-title">Giriş geçmişi</h2>
            {!logins ? (
              <p className="muted">Yükleniyor…</p>
            ) : logins.items.length === 0 ? (
              <p className="muted">Henüz giriş kaydı yok.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Tarih</th>
                    <th>Durum</th>
                    <th>Platform</th>
                    <th>Sürüm</th>
                  </tr>
                </thead>
                <tbody>
                  {logins.items.map((login) => (
                    <tr key={login.id}>
                      <td>{formatDate(login.occurredAt)}</td>
                      <td>{login.success ? 'Başarılı' : 'Başarısız'}</td>
                      <td>{login.platform ?? '—'}</td>
                      <td>{login.appVersion ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card">
            <h2 className="section-title">Oturumlar</h2>
            {!sessions ? (
              <p className="muted">Yükleniyor…</p>
            ) : sessions.items.length === 0 ? (
              <p className="muted">Henüz oturum kaydı yok.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Başlangıç</th>
                    <th>Bitiş</th>
                    <th>Platform</th>
                    <th>Olay</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.items.map((session) => (
                    <tr key={session.id}>
                      <td>{formatDate(session.startedAt)}</td>
                      <td>{formatDate(session.endedAt)}</td>
                      <td>{session.platform ?? '—'}</td>
                      <td>{session.eventCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : null}

      {tab === 'subscriptions' ? (
        <div className="card">
          {!subscriptions ? (
            <p className="muted">Yükleniyor…</p>
          ) : subscriptions.length === 0 ? (
            <p className="muted">Bu kullanıcının aboneliği yok.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Ad</th>
                  <th>Tutar</th>
                  <th>Durum</th>
                  <th>Yenileme</th>
                  <th>Kaynak</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((subscription) => (
                  <tr key={subscription.id}>
                    <td>{subscription.name}</td>
                    <td>
                      {subscription.amount} {subscription.currency}
                    </td>
                    <td>{subscription.status}</td>
                    <td>{formatDate(subscription.nextRenewalDate)}</td>
                    <td>{subscription.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : null}
    </>
  );
}
