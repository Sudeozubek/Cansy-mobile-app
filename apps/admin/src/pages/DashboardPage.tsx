import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { AdminDashboardOverview } from '@cansy/shared-types';
import { ErrorRetry } from '../components/ErrorRetry';
import { adminApiRequest } from '../lib/api';

interface StatCard {
  label: string;
  value: number;
  href?: string;
}

export function DashboardPage() {
  const [data, setData] = useState<AdminDashboardOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    return adminApiRequest<AdminDashboardOverview>('/admin/dashboard/overview')
      .then(setData)
      .catch(() => setError('Dashboard yüklenemedi.'));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <>
        <h1 className="page-title">Dashboard</h1>
        <ErrorRetry message={error} onRetry={() => void load()} />
      </>
    );
  }

  if (!data) {
    return <p className="muted">Yükleniyor…</p>;
  }

  const stats: StatCard[] = [
    { label: 'Toplam kullanıcı', value: data.totalUsers, href: '/users' },
    { label: 'Bugün kayıt', value: data.signupsToday, href: '/users' },
    { label: 'Son 7 gün kayıt', value: data.signupsLast7Days, href: '/users' },
    { label: 'DAU (24s)', value: data.dailyActiveUsers, href: '/engagement' },
    {
      label: 'Uykuda (30g+)',
      value: data.dormantUsers,
      href: '/users?engagementTier=dormant',
    },
    { label: 'Askıda', value: data.suspendedUsers, href: '/users?status=suspended' },
    {
      label: 'Açık destek',
      value: data.openSupportTickets,
      href: '/support?status=open',
    },
  ];

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <div className="card-grid">
        {stats.map((stat) =>
          stat.href ? (
            <Link key={stat.label} to={stat.href} className="card stat-card-link">
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value">{stat.value}</div>
            </Link>
          ) : (
            <div key={stat.label} className="card">
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value">{stat.value}</div>
            </div>
          ),
        )}
      </div>
    </>
  );
}
