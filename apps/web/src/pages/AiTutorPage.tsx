import { useState } from 'react';

interface TutorMessage {
  role: 'assistant' | 'user';
  content: string;
}

export function AiTutorPage() {
  const [objective, setObjective] = useState('Practise natural everyday conversation');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [sessionId, setSessionId] = useState<string>();
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';
  const token = localStorage.getItem('mastery_access_token');

  async function request(path: string, method: 'GET' | 'POST', body?: object) {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => null) as { message?: string } | null;
      throw new Error(payload?.message ?? 'The tutor request could not be completed.');
    }
    return response.json() as Promise<Record<string, unknown>>;
  }

  async function startSession() {
    if (!consent) {
      setError('Confirm the AI interaction notice before starting.');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const session = await request('/ai/sessions', 'POST', {
        cefrLevel: 'B1',
        objective,
        consentCaptured: true,
      });
      setSessionId(String(session.id));
      setMessages([]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to start the tutor.');
    } finally {
      setBusy(false);
    }
  }

  async function sendMessage() {
    if (!sessionId || !message.trim()) return;
    setBusy(true);
    setError(undefined);
    const sentMessage = message.trim();
    setMessage('');
    setMessages((current) => [...current, { role: 'user', content: sentMessage }]);
    try {
      const result = await request(
        `/ai/sessions/${sessionId}/messages`,
        'POST',
        { message: sentMessage },
      );
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: String(result.content) },
      ]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to send the message.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <p className="text-sm font-medium text-amber-400">AI English tutor</p>
      <h1 className="mt-2 text-3xl font-semibold text-white">Practise with guidance</h1>

      {!sessionId ? (
        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <label className="block text-sm font-medium text-slate-300">
            Learning objective
            <input
              value={objective}
              onChange={(event) => setObjective(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white"
            />
          </label>
          <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-slate-300">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-1"
            />
            <span>
              I consent to this session being processed by the configured AI provider.
              Avoid sharing sensitive personal information.
            </span>
          </label>
          {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
          <button
            type="button"
            onClick={startSession}
            disabled={busy}
            className="mt-6 rounded-lg bg-amber-400 px-5 py-3 font-bold text-slate-950 disabled:opacity-60"
          >
            {busy ? 'Starting...' : 'Start B1 practice'}
          </button>
        </section>
      ) : (
        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900">
          <div aria-live="polite" className="min-h-72 space-y-4 p-6">
            {messages.length === 0 && (
              <p className="text-slate-400">Session ready. What would you like to practise?</p>
            )}
            {messages.map((item, index) => (
              <div
                key={`${item.role}-${index}`}
                className={`max-w-xl rounded-xl px-4 py-3 ${
                  item.role === 'user'
                    ? 'ml-auto bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-100'
                }`}
              >
                {item.content}
              </div>
            ))}
          </div>
          {error && <p role="alert" className="px-6 pb-3 text-sm text-red-300">{error}</p>}
          <div className="flex gap-3 border-t border-slate-800 p-4">
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void sendMessage();
              }}
              placeholder="Type in English..."
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white"
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={busy || !message.trim()}
              className="rounded-lg bg-amber-400 px-5 py-3 font-bold text-slate-950 disabled:opacity-60"
            >
              Send
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
