import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { adminApiRequest } from './lib/api';
import { clearSession, isAuthenticated } from './lib/auth';
import { AuditLogPage } from './pages/AuditLogPage';
import { DashboardPage } from './pages/DashboardPage';
import { EngagementPage } from './pages/EngagementPage';
import { LoginPage } from './pages/LoginPage';
import { SupportTicketDetailPage } from './pages/SupportTicketDetailPage';
import { SupportTicketsPage } from './pages/SupportTicketsPage';
import { UserDetailPage } from './pages/UserDetailPage';
import { UsersPage } from './pages/UsersPage';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      setAllowed(false);
      setReady(true);
      return;
    }

    void adminApiRequest('/admin/session')
      .then(() => {
        setAllowed(true);
      })
      .catch(() => {
        clearSession();
        setAllowed(false);
      })
      .finally(() => {
        setReady(true);
      });
  }, []);

  if (!ready) {
    return (
      <div className="login-page">
        <p className="muted">Oturum doğrulanıyor…</p>
      </div>
    );
  }

  if (!allowed) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="users/:id" element={<UserDetailPage />} />
          <Route path="engagement" element={<EngagementPage />} />
          <Route path="support" element={<SupportTicketsPage />} />
          <Route path="support/:id" element={<SupportTicketDetailPage />} />
          <Route path="audit-log" element={<AuditLogPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
