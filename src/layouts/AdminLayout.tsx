import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullPageMessage } from '../components/FullPageMessage';
import { useAuth } from '../lib/auth';
import { AppShell, type NavEntry } from './AppShell';

const nav: NavEntry[] = [
  { to: '/admin/students', label: 'Students', icon: 'users' },
  { to: '/admin/submissions', label: 'Submissions', icon: 'inbox' },
  { to: '/admin/content', label: 'Lesson media', icon: 'media' },
  { to: '/admin/certificates', label: 'Certificates', icon: 'award' },
  { to: '/', label: 'Preview course', icon: 'external', end: true },
];

export default function AdminLayout() {
  const { profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageMessage text="Loading…" />;
  if (!profile) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (profile.must_change_password) return <Navigate to="/change-password" replace />;
  if (profile.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <AppShell homeTo="/admin" badge="Admin" nav={nav}>
      <Outlet />
    </AppShell>
  );
}
