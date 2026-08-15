import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type {
  AdminEngagementScreensResponse,
  AdminSegmentsResponse,
  EngagementTier,
} from '@cansy/shared-types';
import { adminApiRequest } from '../lib/api';

const TIER_LABELS: Record<EngagementTier, string> = {
  new: 'Yeni',
  inactive: 'Geri dönmedi',
  dormant: 'Uykuda',
  low: 'Düşük',
  medium: 'Orta',
  high: 'Yüksek',
};

export function EngagementPage() {
  const [segments, setSegments] = useState<AdminSegmentsResponse | null>(null);
  const [screens, setScreens] = useState<AdminEngagementScreensResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recomputing, setRecomputing] = useState(false);
  const [recomputeMessage, setRecomputeMessage] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([
      adminApiRequest<AdminSegmentsResponse>('/admin/segments'),
      adminApiRequest<AdminEngagementScreensResponse>('/admin/engagement/screens'),
    ])
      .then(([segmentData, screenData]) => {
        setSegments(segmentData);
        setScreens(screenData);
      })
      .catch(() => setError('Engagement verisi yüklenemedi.'));
  }, []);

  async function handleRecompute() {
    setRecomputing(true);
    setRecomputeMessage(null);
    setError(null);
    try {
      const result = await adminApiRequest<{ updated: number }>(
        '/admin/jobs/recompute-engagement-tiers',
        { method: 'POST' },
      );
      const segmentData = await adminApiRequest<AdminSegmentsResponse>('/admin/segments');
      setSegments(segmentData);
      setRecomputeMessage(`${result.updated} kullanıcı güncellendi.`);
    } catch {
      setError('Tier hesaplaması başarısız.');
    } finally {
      setRecomputing(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Engagement</h1>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={recomputing}
          onClick={() => void handleRecompute()}
        >
          {recomputing ? 'Hesaplanıyor…' : 'Tier’ları yeniden hesapla'}
        </button>
      </div>

      {error ? <p className="error-text">{error}</p> : null}
      {recomputeMessage ? <p className="muted">{recomputeMessage}</p> : null}

      {!segments ? (
        <p className="muted">Yükleniyor…</p>
      ) : (
        <>
          <h2 className="section-title">Etkileşim katmanları</h2>
          <div className="card-grid">
            {(Object.keys(TIER_LABELS) as EngagementTier[]).map((tier) => (
              <Link key={tier} to={`/users?engagementTier=${tier}`} className="card stat-card-link">
                <div className="stat-label">{TIER_LABELS[tier]}</div>
                <div className="stat-value">{segments.tiers[tier]}</div>
              </Link>
            ))}
          </div>

          <h2 className="section-title">Hedef segmentler</h2>
          <div className="card-grid">
            {segments.segments.map((segment) => (
              <div key={segment.id} className="card">
                <div className="stat-label">{segment.label}</div>
                <div className="stat-value">{segment.count}</div>
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className="section-title" style={{ marginTop: 24 }}>
        Ekran görüntülemeleri {screens ? `(son ${screens.periodDays} gün)` : ''}
      </h2>
      <div className="card">
        {!screens ? (
          <p className="muted">Yükleniyor…</p>
        ) : screens.items.length === 0 ? (
          <p className="muted">Henüz ekran verisi yok.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Ekran</th>
                <th>Görüntüleme</th>
              </tr>
            </thead>
            <tbody>
              {screens.items.map((row) => (
                <tr key={row.screen}>
                  <td>{row.screen}</td>
                  <td>{row.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
