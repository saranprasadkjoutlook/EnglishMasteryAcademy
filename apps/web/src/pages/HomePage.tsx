import { Link } from 'react-router-dom';

const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function HomePage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-amber-400">
            Communication mastery
          </p>
          <h1 className="mt-5 text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-7xl">
            Speak with clarity. Learn with purpose.
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300">
            Structured English learning from A1 to C2, combining expert curriculum,
            measurable mastery and responsible AI practice.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/courses" className="rounded-lg bg-amber-400 px-5 py-3 font-bold text-slate-950">
              Explore courses
            </Link>
            <Link to="/method" className="rounded-lg border border-slate-700 px-5 py-3 font-semibold text-white">
              Our method
            </Link>
          </div>
        </div>
      </section>
      <section className="border-y border-slate-800 bg-slate-900/60">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-5 sm:grid-cols-6 sm:px-8">
          {levels.map((level) => (
            <div key={level} className="border-slate-800 px-4 py-8 text-center sm:border-r">
              <span className="text-2xl font-bold text-amber-300">{level}</span>
              <span className="mt-2 block text-xs text-slate-400">CEFR level</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
