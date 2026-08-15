import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { AdminSupportTicketsListResponse } from '@cansy/shared-types';
import { ErrorRetry } from '../components/ErrorRetry';
import { Pagination } from '../components/Pagination';
import { adminApiRequest } from '../lib/api';
import { TICKET_CATEGORY_LABELS, TICKET_STATUS_LABELS, ticketStatusBadgeClass } from '../lib/labels';

const PAGE_SIZE = 25;

export function SupportTicketsPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState(() => searchParams.get('status') ?? '');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminSupportTicketsListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStatus(searchParams.get('status') ?? '');
  }, [searchParams]);

  useEffect(() => {
    setPage(1);
  }, [status]);

  const load = useCallback(() => {
    const query = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
    });
    if (status) {
      query.set('status', status);
    }

    setError(null);
    return adminApiRequest<AdminSupportTicketsListResponse>(
      `/admin/support/tickets?${query.toString()}`,
    )
      .then(setData)
      .catch(() => setError('Destek talepleri yüklenemedi.'));
  }, [page, status]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <h1 className="page-title">Destek</h1>
      <div className="toolbar">
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Tüm durumlar</option>
          {Object.entries(TICKET_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {error ? <ErrorRetry message={error} onRetry={() => void load()} /> : null}
      {!data && !error ? (
        <p className="muted">Yükleniyor…</p>
      ) : data ? (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Konu</th>
                <th>Kullanıcı</th>
                <th>Kategori</th>
                <th>Durum</th>
                <th>Tarih</th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="muted">
                    Henüz destek talebi yok.
                  </td>
                </tr>
              ) : (
                data.items.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>
                      <Link to={`/support/${ticket.id}`}>{ticket.subject}</Link>
                    </td>
                    <td>
                      <Link to={`/users/${ticket.userId}`}>{ticket.userEmail}</Link>
                    </td>
                    <td>{TICKET_CATEGORY_LABELS[ticket.category] ?? ticket.category}</td>
                    <td>
                      <span className={ticketStatusBadgeClass(ticket.status)}>
                        {TICKET_STATUS_LABELS[ticket.status] ?? ticket.status}
                      </span>
                    </td>
                    <td>{new Date(ticket.createdAt).toLocaleString('tr-TR')}</td>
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
