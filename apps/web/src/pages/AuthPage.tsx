import { useState } from 'react';
import { Link } from 'react-router-dom';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const [email, setEmail] = useState('');
  const identityUrl = import.meta.env.VITE_ENTRA_EXTERNAL_ID_URL as string | undefined;

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-5 py-12">
      <section className="w-full rounded-2xl border border-slate-800 bg-slate-900 p-7">
        <h1 className="text-3xl font-semibold text-white">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Secure identity is managed by the configured identity provider.
        </p>
        {identityUrl ? (
          <a
            href={`${identityUrl}?email_hint=${encodeURIComponent(email)}`}
            className="mt-7 block rounded-lg bg-amber-400 px-4 py-3 text-center font-bold text-slate-950"
          >
            Continue securely
          </a>
        ) : (
          <p className="mt-7 rounded-lg border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">
            Identity provider configuration is pending. Contact the academy administrator to enable access.
          </p>
        )}
        {mode === 'register' && (
          <label className="mt-6 block text-sm font-medium text-slate-300">
            Email address
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white"
              autoComplete="email"
            />
          </label>
        )}
        <p className="mt-6 text-sm text-slate-400">
          {mode === 'login' ? 'New to the academy?' : 'Already registered?'}{' '}
          <Link className="text-amber-300" to={mode === 'login' ? '/register' : '/login'}>
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </Link>
        </p>
      </section>
    </main>
  );
}
