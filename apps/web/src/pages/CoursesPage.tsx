import { useQuery } from '@tanstack/react-query';

interface Course {
  id: string;
  title: string;
  description: string | null;
  cefrLevel: { code: string; name: string };
  programme: { title: string } | null;
}

interface CourseResponse {
  items: Course[];
  total: number;
}

export function CoursesPage() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';
  const query = useQuery<CourseResponse>({
    queryKey: ['courses'],
    queryFn: async () => {
      const response = await fetch(`${baseUrl}/courses`);
      if (!response.ok) throw new Error('Unable to load courses');
      return response.json();
    },
  });

  return (
    <main className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-400">Programs</p>
      <h1 className="mt-3 text-4xl font-semibold text-white">Courses and programmes</h1>
      {query.isLoading && <p className="mt-8 text-slate-400">Loading courses...</p>}
      {query.isError && (
        <div className="mt-8 rounded-xl border border-red-900/60 bg-red-950/30 p-5 text-red-200" role="alert">
          Courses are unavailable right now. Please try again shortly.
        </div>
      )}
      {query.data?.items.length === 0 && (
        <div className="mt-8 rounded-xl border border-slate-800 p-8 text-slate-400">
          No published courses are available yet.
        </div>
      )}
      {query.data && query.data.items.length > 0 && (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {query.data.items.map((course) => (
            <article key={course.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <span className="rounded-full border border-amber-400/40 px-3 py-1 text-xs font-bold text-amber-300">
                {course.cefrLevel.code}
              </span>
              <h2 className="mt-5 text-xl font-semibold text-white">{course.title}</h2>
              <p className="mt-3 leading-7 text-slate-400">{course.description ?? 'Structured English learning programme.'}</p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
