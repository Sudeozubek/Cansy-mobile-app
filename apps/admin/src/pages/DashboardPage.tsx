import { useEffect, useState } from 'react';
import type { AdminDashboardOverview } from '@cansy/shared-types';
import { apiRequest } from '../lib/api';
import { getAccessToken } from '../lib/auth';

export function DashboardPage() {
  const [data, setData] = useState<AdminDashboardOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiRequest<AdminDashboardOverview>('/admin/dashboard/overview', {
      token: getAccessToken(),
    })
      .then(setData)
      .catch(() => setError('Dashboard yüklenemedi.'));
  }, []);

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (!data) {
    return <p className="muted">Yükleniyor…</p>;
  }

  const stats = [
    { label: 'Toplam kullanıcı', value: data.totalUsers },
    { label: 'Bugün kayıt', value: data.signupsToday },
    { label: 'Son 7 gün kayıt', value: data.signupsLast7Days },
    { label: 'DAU (24s)', value: data.dailyActiveUsers },
    { label: 'Uykuda (14g+)', value: data.dormantUsers },
    { label: 'Askıda', value: data.suspendedUsers },
  ];

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <div className="card-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <div className="stat-label">{stat.label}</div>
            <div className="stat-value">{stat.value}</div>
          </div>
        ))}
      </div>
    </>
  );
}
