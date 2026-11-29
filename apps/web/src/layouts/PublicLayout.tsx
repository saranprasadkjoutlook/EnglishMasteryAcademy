import { Outlet } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <PublicHeader />
      <Outlet />
    </div>
  );
}
