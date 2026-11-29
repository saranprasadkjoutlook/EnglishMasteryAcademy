import { Link } from 'react-router-dom';

const cards = [
  { label: 'Student management', href: '/admin/users', detail: 'Review accounts, status and role assignments.' },
  { label: 'Course management', href: '/admin/courses', detail: 'Manage programmes, modules and curriculum.' },
  { label: 'Reports', href: '/admin/reports', detail: 'Review enrolment and competency evidence.' },
  { label: 'Audit and settings', href: '/admin/audit', detail: 'Inspect security-sensitive administrative activity.' },
];

export function AdminDashboard() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <p className="text-sm font-medium text-slate-400">Super administration</p>
      <h1 className="mt-2 text-3xl font-semibold text-white">Platform overview</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.href}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-amber-400/60"
          >
            <h2 className="text-xl font-semibold text-white">{card.label}</h2>
            <p className="mt-3 leading-7 text-slate-400">{card.detail}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
