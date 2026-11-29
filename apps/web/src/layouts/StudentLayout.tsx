import { NavLink, Outlet } from 'react-router-dom';

export function StudentLayout() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-800 bg-slate-900 p-5 md:block">
        <NavLink to="/student" className="block text-lg font-bold">
          Mastery <span className="text-amber-400">Academy</span>
        </NavLink>
        <nav aria-label="Student navigation" className="mt-8 space-y-2">
          <NavLink end to="/student" className={linkClass}>Dashboard</NavLink>
          <NavLink to="/student/courses" className={linkClass}>My courses</NavLink>
          <NavLink to="/student/progress" className={linkClass}>Progress</NavLink>
          <NavLink to="/student/tutor" className={linkClass}>AI tutor</NavLink>
          <NavLink to="/student/profile" className={linkClass}>Profile</NavLink>
          <NavLink to="/student/subscription" className={linkClass}>Subscription</NavLink>
        </nav>
      </aside>
      <main className="min-h-screen md:ml-64">
        <Outlet />
      </main>
    </div>
  );
}
