import { Link, NavLink } from 'react-router-dom';

export function PublicHeader() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${isActive ? 'text-amber-300' : 'text-slate-300 hover:text-white'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="text-lg font-bold tracking-tight text-white">
          Mastery <span className="text-amber-400">Academy</span>
        </Link>
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          <NavLink to="/about" className={linkClass}>About</NavLink>
          <NavLink to="/courses" className={linkClass}>Courses</NavLink>
          <NavLink to="/method" className={linkClass}>Method</NavLink>
          <NavLink to="/pricing" className={linkClass}>Pricing</NavLink>
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white">
            Log in
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300"
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}
