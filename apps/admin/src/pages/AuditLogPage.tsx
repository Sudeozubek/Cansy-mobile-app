import { useEffect, useState } from 'react';
import type { AdminAuditLogResponse } from '@cansy/shared-types';
import { apiRequest } from '../lib/api';
import { getAccessToken } from '../lib/auth';

export function AuditLogPage() {
  const [data, setData] = useState<AdminAuditLogResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiRequest<AdminAuditLogResponse>('/admin/audit-log?page=1&pageSize=50', {
      token: getAccessToken(),
    })
      .then(setData)
      .catch(() => setError('Audit log yüklenemedi.'));
  }, []);

  return (
    <>
      <h1 className="page-title">Audit log</h1>
      {error ? <p className="error-text">{error}</p> : null}
      {!data ? (
        <p className="muted">Yükleniyor…</p>
      ) : (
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
              {data.items.map((entry) => (
                <tr key={entry.id}>
                  <td>{new Date(entry.createdAt).toLocaleString('tr-TR')}</td>
                  <td>{entry.actorEmail}</td>
                  <td>{entry.action}</td>
                  <td>
                    {entry.targetType}
                    {entry.targetId ? ` · ${entry.targetId}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
