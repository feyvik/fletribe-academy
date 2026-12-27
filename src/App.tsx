import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FullPageMessage } from './components/FullPageMessage';
import { AuthProvider } from './lib/auth';

// Every page is loaded only when it's first opened, so the first visit downloads far less.
// Admin pages are never downloaded by students.
const loadStudentLayout = () => import('./layouts/StudentLayout');
const loadAdminLayout = () => import('./layouts/AdminLayout');
const loadHome = () => import('./pages/Home');
const loadWeek = () => import('./pages/WeekPage');
const loadLesson = () => import('./pages/LessonPage');
const loadLogin = () => import('./pages/Login');
const loadVerify = () => import('./pages/Verify');
const loadStudents = () => import('./pages/admin/Students');

// Start the page's download straight away. Otherwise it waits for the app to start and, on signed-in pages, for the sign-in check.
// Failures are ignored here: the page asks again when it's shown, and ErrorBoundary handles it if that fails too.
const early: [RegExp, (() => Promise<unknown>)[]][] = [
  [/^\/login\/?$/, [loadLogin]],
  [/^\/verify\/[^/]+/, [loadVerify]],
  [/^\/$/, [loadStudentLayout, loadHome]],
  [/^\/weeks\/[^/]+\/?$/, [loadStudentLayout, loadWeek]],
  [/^\/weeks\/[^/]+\/[^/]+/, [loadStudentLayout, loadLesson]],
  [/^\/admin(\/students)?\/?$/, [loadAdminLayout, loadStudents]],
];
early.find(([path]) => path.test(location.pathname))?.[1].forEach((load) => load().catch(() => {}));

const StudentLayout = lazy(loadStudentLayout);
const AdminLayout = lazy(loadAdminLayout);
const Login = lazy(loadLogin);
const ChangePassword = lazy(() => import('./pages/ChangePassword'));
const Verify = lazy(loadVerify);
const Home = lazy(loadHome);
const WeekPage = lazy(loadWeek);
const LessonPage = lazy(loadLesson);
const Certificates = lazy(() => import('./pages/Certificates'));
const Profile = lazy(() => import('./pages/Profile'));
const Students = lazy(loadStudents);
const StudentDetail = lazy(() => import('./pages/admin/StudentDetail'));
const Content = lazy(() => import('./pages/admin/Content'));
const Submissions = lazy(() => import('./pages/admin/Submissions'));
const CertificatesAdmin = lazy(() => import('./pages/admin/CertificatesAdmin'));

/** Shown inside a layout while the next page's code downloads. */
function PageLoading() {
  return <p role="status" className="py-10 text-muted">Loading…</p>;
}

export default function App() {
  return (
    <ErrorBoundary>
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<FullPageMessage text="Loading…" />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/change-password" element={<ChangePassword />} />
            {/* Public: anyone with a certificate number can verify it. */}
            <Route path="/verify/:number" element={<Verify />} />

            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="students" replace />} />
              <Route path="students" element={<Suspense fallback={<PageLoading />}><Students /></Suspense>} />
              <Route path="students/:id" element={<Suspense fallback={<PageLoading />}><StudentDetail /></Suspense>} />
              <Route path="content" element={<Suspense fallback={<PageLoading />}><Content /></Suspense>} />
              <Route path="submissions" element={<Suspense fallback={<PageLoading />}><Submissions /></Suspense>} />
              <Route path="certificates" element={<Suspense fallback={<PageLoading />}><CertificatesAdmin /></Suspense>} />
            </Route>

            <Route element={<StudentLayout />}>
              <Route index element={<Suspense fallback={<PageLoading />}><Home /></Suspense>} />
              <Route path="weeks/:weekId" element={<Suspense fallback={<PageLoading />}><WeekPage /></Suspense>} />
              <Route path="weeks/:weekId/:day" element={<Suspense fallback={<PageLoading />}><LessonPage /></Suspense>} />
              <Route path="certificates" element={<Suspense fallback={<PageLoading />}><Certificates /></Suspense>} />
              <Route path="profile" element={<Suspense fallback={<PageLoading />}><Profile /></Suspense>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
    </ErrorBoundary>
  );
}
