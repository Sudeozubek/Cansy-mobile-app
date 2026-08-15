import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { AdminUsersListResponse } from '@cansy/shared-types';
import { apiRequest } from '../lib/api';
import { getAccessToken } from '../lib/auth';

function statusBadge(status: string) {
  if (status === 'active') return 'badge badge-active';
  if (status === 'suspended') return 'badge badge-suspended';
  return 'badge badge-deleted';
}

export function UsersPage() {
  const [search, setSearch] = useState('');
  const [data, setData] = useState<AdminUsersListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const query = new URLSearchParams({ page: '1', pageSize: '25' });
    if (search.trim()) {
      query.set('search', search.trim());
    }

    void apiRequest<AdminUsersListResponse>(`/admin/users?${query.toString()}`, {
      token: getAccessToken(),
    })
      .then(setData)
      .catch(() => setError('Kullanıcı listesi yüklenemedi.'));
  }, [search]);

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
                <th>Rol</th>
                <th>Son giriş</th>
                <th>Uyku (gün)</th>
                <th>Abonelik</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((user) => (
                <tr key={user.id}>
                  <td>
                    <Link to={`/users/${user.id}`}>{user.email}</Link>
                  </td>
                  <td>
                    <span className={statusBadge(user.status)}>{user.status}</span>
                  </td>
                  <td>{user.role}</td>
                  <td>{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString('tr-TR') : '—'}</td>
                  <td>{user.daysInactive ?? '—'}</td>
                  <td>{user.subscriptionCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted" style={{ marginTop: 12 }}>
            Toplam {data.total} kullanıcı
          </p>
        </div>
      )}
    </>
  );
}
