import { NavLink, Outlet } from 'react-router-dom';

export function AdminLayout() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-800 bg-slate-900 p-5 lg:block">
        <NavLink to="/admin" className="block text-lg font-bold">
          Mastery <span className="text-amber-400">Academy</span>
        </NavLink>
        <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-slate-500">Administration</p>
        <nav aria-label="Administrator navigation" className="mt-8 space-y-2">
          <NavLink end to="/admin" className={linkClass}>Overview</NavLink>
          <NavLink to="/admin/users" className={linkClass}>Users</NavLink>
          <NavLink to="/admin/courses" className={linkClass}>Courses</NavLink>
          <NavLink to="/admin/reports" className={linkClass}>Reports</NavLink>
          <NavLink to="/admin/audit" className={linkClass}>Audit log</NavLink>
          <NavLink to="/admin/settings" className={linkClass}>Settings</NavLink>
        </nav>
      </aside>
      <main className="min-h-screen lg:ml-64">
        <Outlet />
      </main>
    </div>
  );
}
