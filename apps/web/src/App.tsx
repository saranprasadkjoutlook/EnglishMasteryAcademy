import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { StudentLayout } from './layouts/StudentLayout';
import { AuthPage } from './pages/AuthPage';
import { ContentPage } from './pages/ContentPage';
import { CoursesPage } from './pages/CoursesPage';
import { HomePage } from './pages/HomePage';
import { StudentDashboard } from './pages/StudentDashboard';
import { AiTutorPage } from './pages/AiTutorPage';
import { AdminLayout } from './layouts/AdminLayout';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminPlaceholder } from './pages/AdminPlaceholder';
import { SubscriptionPage } from './pages/SubscriptionPage';

function NotFoundPage() {
  return (
    <ContentPage eyebrow="404" title="Page not found">
      <p>The page you requested does not exist or has moved.</p>
    </ContentPage>
  );
}

function StudentPlaceholder({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold text-white">{title}</h1>
      <p className="mt-4 text-slate-400">This area is being prepared for the next phase.</p>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={
          <ContentPage eyebrow="About" title="Excellence in English communication">
            <p>Mastery Academy develops practical, confident communication through structured curriculum and measurable competency.</p>
          </ContentPage>
        } />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="method" element={
          <ContentPage eyebrow="Method" title="Learn, practise, demonstrate, master">
            <p>Students follow CEFR-aligned learning paths, practise across speaking, listening, reading and writing, and demonstrate mastery against measurable criteria.</p>
          </ContentPage>
        } />
        <Route path="pricing" element={
          <ContentPage eyebrow="Pricing" title="Flexible learning access">
            <p>Free, monthly, annual and programme-specific access options will be available when subscriptions are activated.</p>
          </ContentPage>
        } />
        <Route path="login" element={<AuthPage mode="login" />} />
        <Route path="register" element={<AuthPage mode="register" />} />
      </Route>
      <Route path="/student" element={<StudentLayout />}>
        <Route index element={<StudentDashboard />} />
        <Route path="courses" element={<StudentPlaceholder title="My courses" />} />
        <Route path="progress" element={<StudentPlaceholder title="Learning progress" />} />
        <Route path="tutor" element={<AiTutorPage />} />
        <Route path="profile" element={<StudentPlaceholder title="Student profile" />} />
        <Route path="subscription" element={<SubscriptionPage />} />
      </Route>
      <Route path="/dashboard" element={<Navigate to="/student" replace />} />
      <Route
        path="/teacher"
        element={
          <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:px-8">
            <div className="mx-auto max-w-5xl">
              <p className="text-sm font-medium text-slate-400">Teacher workspace</p>
              <h1 className="mt-2 text-3xl font-semibold text-white">Welcome, Nishitha</h1>
              <p className="mt-4 text-slate-400">Course facilitation and student progress tools are ready for the next implementation phase.</p>
            </div>
          </main>
        }
      />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminPlaceholder title="User and role management" />} />
        <Route path="courses" element={<AdminPlaceholder title="Course and curriculum management" />} />
        <Route path="reports" element={<AdminPlaceholder title="Reports and analytics" />} />
        <Route path="audit" element={<AdminPlaceholder title="Audit log" />} />
        <Route path="settings" element={<AdminPlaceholder title="Platform settings" />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App
