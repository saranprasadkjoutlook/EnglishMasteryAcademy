import { Link } from 'react-router-dom';

export function StudentDashboard() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <p className="text-sm font-medium text-slate-400">Student dashboard</p>
      <h1 className="mt-2 text-3xl font-semibold text-white">Your learning overview</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {[
          ['0', 'Courses in progress'],
          ['A1', 'Current CEFR level'],
          ['0', 'Achievements'],
        ].map(([value, label]) => (
          <section key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <strong className="text-3xl text-amber-300">{value}</strong>
            <p className="mt-2 text-sm text-slate-400">{label}</p>
          </section>
        ))}
      </div>
      <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-xl font-semibold">Continue learning</h2>
        <p className="mt-2 text-slate-400">Browse the course catalogue and enrol when your learning path is ready.</p>
        <Link to="/courses" className="mt-5 inline-block rounded-lg bg-amber-400 px-4 py-2 font-bold text-slate-950">
          Browse courses
        </Link>
      </section>
    </div>
  );
}
