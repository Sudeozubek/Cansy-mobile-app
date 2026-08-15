import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { AdminSupportTicketDetail } from '@cansy/shared-types';
import { SUPPORT_TICKET_STATUSES } from '@cansy/shared-types';
import { adminApiRequest, ApiRequestError } from '../lib/api';
import { TICKET_CATEGORY_LABELS, TICKET_STATUS_LABELS, ticketStatusBadgeClass } from '../lib/labels';

export function SupportTicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<AdminSupportTicketDetail | null>(null);
  const [status, setStatus] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [resolutionMessage, setResolutionMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isResolvedStatus = status === 'resolved' || status === 'closed';

  const load = useCallback(async () => {
    if (!id) return;
    const detail = await adminApiRequest<AdminSupportTicketDetail>(`/admin/support/tickets/${id}`);
    setTicket(detail);
    setStatus(detail.status);
    setInternalNote(detail.internalNote ?? '');
    setResolutionMessage(detail.resolutionMessage ?? '');
  }, [id]);

  useEffect(() => {
    void load().catch(() => setError('Destek talebi yüklenemedi.'));
  }, [load]);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!id || !ticket) return;

    setPending(true);
    setError(null);
    setSaveMessage(null);

    try {
      const payload: {
        status: string;
        internalNote: string;
        resolutionMessage?: string;
      } = {
        status,
        internalNote,
      };

      if (isResolvedStatus || resolutionMessage.trim()) {
        payload.resolutionMessage = resolutionMessage.trim();
      }

      const updated = await adminApiRequest<AdminSupportTicketDetail>(`/admin/support/tickets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setTicket(updated);
      setResolutionMessage(updated.resolutionMessage ?? '');
      setSaveMessage(
        isResolvedStatus
          ? 'Kaydedildi. E-posta gönderimi Phase 6c ile aktif olacak; yanıt metni saklandı.'
          : 'Kaydedildi.',
      );
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError('Güncelleme başarısız.');
      }
    } finally {
      setPending(false);
    }
  }

  if (!ticket) {
    return <p className="muted">{error ?? 'Yükleniyor…'}</p>;
  }

  return (
    <>
      <p className="muted">
        <Link to="/support">← Destek</Link>
      </p>
      <h1 className="page-title">{ticket.subject}</h1>

      <div className="card stack">
        <div className="detail-grid">
          <div className="detail-item">
            <label>Kullanıcı</label>
            <div>
              <Link to={`/users/${ticket.userId}`}>{ticket.userEmail}</Link>
            </div>
          </div>
          <div className="detail-item">
            <label>Kategori</label>
            <div>{TICKET_CATEGORY_LABELS[ticket.category] ?? ticket.category}</div>
          </div>
          <div className="detail-item">
            <label>Durum</label>
            <div>
              <span className={ticketStatusBadgeClass(ticket.status)}>
                {TICKET_STATUS_LABELS[ticket.status] ?? ticket.status}
              </span>
            </div>
          </div>
          <div className="detail-item">
            <label>Kaynak</label>
            <div>{ticket.source}</div>
          </div>
          <div className="detail-item">
            <label>Oluşturulma</label>
            <div>{new Date(ticket.createdAt).toLocaleString('tr-TR')}</div>
          </div>
          {ticket.resolvedAt ? (
            <div className="detail-item">
              <label>Çözülme</label>
              <div>{new Date(ticket.resolvedAt).toLocaleString('tr-TR')}</div>
            </div>
          ) : null}
        </div>

        <div>
          <h2 className="section-title">Kullanıcının mesajı</h2>
          <p className="ticket-body">{ticket.body}</p>
        </div>

        <form onSubmit={(event) => void handleSave(event)}>
          <h2 className="section-title">Operasyon</h2>
          <label className="field">
            Durum
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              {SUPPORT_TICKET_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {TICKET_STATUS_LABELS[value] ?? value}
                </option>
              ))}
            </select>
          </label>

          {isResolvedStatus ? (
            <label className="field">
              Kullanıcıya gidecek yanıt (e-posta)
              <textarea
                rows={5}
                required
                value={resolutionMessage}
                onChange={(event) => setResolutionMessage(event.target.value)}
                placeholder="Merhaba, sorununuzu inceledik. Şu adımları deneyebilirsiniz…"
              />
              <span className="field-hint">
                <strong>{ticket.userEmail}</strong> adresine gönderilecek. E-posta altyapısı Phase 6c
                ile devreye girecek; metin şimdiden kaydedilir.
              </span>
            </label>
          ) : (
            <p className="muted">
              Kullanıcıya e-posta yanıtı yazmak için durumu <strong>Çözüldü</strong> veya{' '}
              <strong>Kapatıldı</strong> seç.
            </p>
          )}

          <label className="field">
            Ekip içi not
            <textarea
              rows={3}
              value={internalNote}
              onChange={(event) => setInternalNote(event.target.value)}
              placeholder="Sadece admin ekibi görür; kullanıcıya gitmez."
            />
          </label>

          {error ? <p className="error-text">{error}</p> : null}
          {saveMessage ? <p className="muted">{saveMessage}</p> : null}
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? 'Kaydediliyor…' : 'Kaydet'}
          </button>
        </form>
      </div>
    </>
  );
}
