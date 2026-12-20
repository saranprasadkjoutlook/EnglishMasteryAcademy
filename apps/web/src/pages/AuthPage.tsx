import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const [email, setEmail] = useState('');
  const [loginName, setLoginName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const identityUrl = import.meta.env.VITE_ENTRA_EXTERNAL_ID_URL as string | undefined;
  const baseUrl =
    import.meta.env.VITE_API_BASE_URL ??
    (import.meta.env.DEV ? 'http://localhost:3000/api/v1' : '');

  async function submitLocalLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!baseUrl) {
      setError('Login service is not configured. Please contact the site administrator.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginName, password }),
      });
      if (!response.ok) {
        throw new Error('Invalid login name or password');
      }
      const result = await response.json();
      localStorage.setItem('mastery_access_token', result.accessToken);
      localStorage.setItem('mastery_user', JSON.stringify(result.user));
      if (result.user.roles.includes('SUPER_ADMIN')) {
        navigate('/admin');
      } else if (result.user.roles.includes('TEACHER')) {
        navigate('/teacher');
      } else {
        navigate('/student');
      }
    } catch (loginError) {
      setError(
        loginError instanceof TypeError
          ? 'Could not reach the login service. Check the API URL and CORS configuration.'
          : loginError instanceof Error
            ? loginError.message
            : 'Unable to log in',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-5 py-12">
      <section className="w-full rounded-2xl border border-slate-800 bg-slate-900 p-7">
        <h1 className="text-3xl font-semibold text-white">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Secure identity is managed by the configured identity provider.
        </p>
        {mode === 'login' ? (
          <form className="mt-7 space-y-5" onSubmit={submitLocalLogin}>
            <label className="block text-sm font-medium text-slate-300">
              Login name
              <input
                value={loginName}
                onChange={(event) => setLoginName(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                autoComplete="username"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-300">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                autoComplete="current-password"
                required
              />
            </label>
            {error && (
              <p className="rounded-lg border border-red-900/60 bg-red-950/30 p-3 text-sm text-red-200" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-amber-400 px-4 py-3 font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Log in'}
            </button>
          </form>
        ) : identityUrl ? (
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
