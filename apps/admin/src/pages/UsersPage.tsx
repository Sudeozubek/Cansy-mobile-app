import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { AdminUsersListResponse, EngagementTier } from '@cansy/shared-types';
import { adminApiRequest } from '../lib/api';
import { Pagination } from '../components/Pagination';

const PAGE_SIZE = 25;

const TIER_LABELS: Record<EngagementTier, string> = {
  new: 'Yeni',
  inactive: 'Geri dönmedi',
  dormant: 'Uykuda',
  low: 'Düşük',
  medium: 'Orta',
  high: 'Yüksek',
};

function statusBadge(status: string) {
  if (status === 'active') return 'badge badge-active';
  if (status === 'suspended') return 'badge badge-suspended';
  return 'badge badge-deleted';
}

function tierBadge(tier: EngagementTier) {
  return `badge badge-tier-${tier}`;
}

export function UsersPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [lastLogin, setLastLogin] = useState('');
  const [hasSubscription, setHasSubscription] = useState('');
  const [engagementTier, setEngagementTier] = useState(
    () => searchParams.get('engagementTier') ?? '',
  );
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminUsersListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setEngagementTier(searchParams.get('engagementTier') ?? '');
  }, [searchParams]);

  useEffect(() => {
    setPage(1);
  }, [search, status, lastLogin, hasSubscription, engagementTier]);

  useEffect(() => {
    const query = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
    });
    if (search.trim()) {
      query.set('search', search.trim());
    }
    if (status) {
      query.set('status', status);
    }
    if (lastLogin) {
      query.set('lastLogin', lastLogin);
    }
    if (hasSubscription) {
      query.set('hasSubscription', hasSubscription);
    }
    if (engagementTier) {
      query.set('engagementTier', engagementTier);
    }

    void adminApiRequest<AdminUsersListResponse>(`/admin/users?${query.toString()}`)
      .then(setData)
      .catch(() => setError('Kullanıcı listesi yüklenemedi.'));
  }, [search, status, lastLogin, hasSubscription, engagementTier, page]);

  return (
    <>
      <h1 className="page-title">Kullanıcılar</h1>
      <div className="toolbar">
        <input
          type="search"
          placeholder="E-posta ara…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Tüm durumlar</option>
          <option value="active">Aktif</option>
          <option value="suspended">Askıda</option>
          <option value="deleted">Silinmiş</option>
        </select>
        <select value={engagementTier} onChange={(event) => setEngagementTier(event.target.value)}>
          <option value="">Tüm tier’lar</option>
          {(Object.keys(TIER_LABELS) as EngagementTier[]).map((tier) => (
            <option key={tier} value={tier}>
              {TIER_LABELS[tier]}
            </option>
          ))}
        </select>
        <select value={lastLogin} onChange={(event) => setLastLogin(event.target.value)}>
          <option value="">Son giriş</option>
          <option value="today">Bugün</option>
          <option value="7d">Son 7 gün</option>
          <option value="30d">Son 30 gün</option>
          <option value="never">Geri dönmedi</option>
          <option value="over_30d">30+ gün önce</option>
        </select>
        <select
          value={hasSubscription}
          onChange={(event) => setHasSubscription(event.target.value)}
        >
          <option value="">Abonelik</option>
          <option value="true">Aboneliği var</option>
          <option value="false">Aboneliği yok</option>
        </select>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {!data ? (
        <p className="muted">Yükleniyor…</p>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>E-posta</th>
                <th>Durum</th>
                <th>Tier</th>
                <th>Son giriş</th>
                <th>Uyku (gün)</th>
                <th>Abonelik</th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="muted">
                    Sonuç bulunamadı.
                  </td>
                </tr>
              ) : (
                data.items.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <Link to={`/users/${user.id}`}>{user.email}</Link>
                    </td>
                    <td>
                      <span className={statusBadge(user.status)}>{user.status}</span>
                    </td>
                    <td>
                      <span className={tierBadge(user.engagementTier)}>
                        {TIER_LABELS[user.engagementTier]}
                      </span>
                    </td>
                    <td>
                      {user.lastLoginAt
                        ? new Date(user.lastLoginAt).toLocaleString('tr-TR')
                        : '—'}
                    </td>
                    <td>{user.daysInactive ?? '—'}</td>
                    <td>{user.subscriptionCount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            onPageChange={setPage}
          />
        </div>
      )}
    </>
  );
}
