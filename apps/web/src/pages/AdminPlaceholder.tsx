export function AdminPlaceholder({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold text-white">{title}</h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-400">
        Administrative operations are available through permission-protected APIs.
        Live management data appears when the database migration and identity provider are connected.
      </p>
    </div>
  );
}
