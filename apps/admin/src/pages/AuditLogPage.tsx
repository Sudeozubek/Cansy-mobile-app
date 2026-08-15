import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { AdminAuditLogResponse } from '@cansy/shared-types';
import { ErrorRetry } from '../components/ErrorRetry';
import { Pagination } from '../components/Pagination';
import { adminApiRequest } from '../lib/api';

const PAGE_SIZE = 50;

export function AuditLogPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminAuditLogResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    return adminApiRequest<AdminAuditLogResponse>(
      `/admin/audit-log?page=${page}&pageSize=${PAGE_SIZE}`,
    )
      .then(setData)
      .catch(() => setError('Audit log yüklenemedi.'));
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <h1 className="page-title">Audit log</h1>
      {error ? <ErrorRetry message={error} onRetry={() => void load()} /> : null}
      {!data && !error ? (
        <p className="muted">Yükleniyor…</p>
      ) : data ? (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Zaman</th>
                <th>Aktör</th>
                <th>Aksiyon</th>
                <th>Hedef</th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="muted">
                    Henüz kayıt yok.
                  </td>
                </tr>
              ) : (
                data.items.map((entry) => (
                  <tr key={entry.id}>
                    <td>{new Date(entry.createdAt).toLocaleString('tr-TR')}</td>
                    <td>{entry.actorEmail}</td>
                    <td>{entry.action}</td>
                    <td>
                      {entry.targetType}
                      {entry.targetId
                        ? entry.targetType === 'user'
                          ? ` · `
                          : ` · ${entry.targetId}`
                        : null}
                      {entry.targetId && entry.targetType === 'user' ? (
                        <Link to={`/users/${entry.targetId}`}>{entry.targetId.slice(0, 8)}…</Link>
                      ) : null}
                    </td>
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
      ) : null}
    </>
  );
}
