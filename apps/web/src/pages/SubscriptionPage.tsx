import { useQuery } from '@tanstack/react-query';

interface Entitlements {
  active: boolean;
  plans: string[];
}

export function SubscriptionPage() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';
  const token = localStorage.getItem('mastery_access_token');
  const query = useQuery<Entitlements>({
    queryKey: ['subscriptions', 'mine'],
    enabled: Boolean(token),
    queryFn: async () => {
      if (!token) throw new Error('Log in to view your subscription.');
      const response = await fetch(`${baseUrl}/subscriptions/mine`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Subscription information is unavailable.');
      return response.json();
    },
  });
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <p className="text-sm font-medium text-slate-400">Subscription</p>
      <h1 className="mt-2 text-3xl font-semibold text-white">Learning access</h1>
      {!token && (
        <p role="alert" className="mt-6 text-red-300">Log in to view your subscription.</p>
      )}
      {query.isError && (
        <p role="alert" className="mt-6 text-red-300">
          {query.error instanceof Error ? query.error.message : 'Unable to load subscription.'}
        </p>
      )}
      {query.data && (
        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">Current status</p>
          <h2 className="mt-2 text-2xl font-semibold text-amber-300">
            {query.data.active ? 'Active access' : 'No active subscription'}
          </h2>
          {query.data.plans.length > 0 && (
            <p className="mt-4 text-slate-300">
              Plans: {query.data.plans.join(', ')}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
