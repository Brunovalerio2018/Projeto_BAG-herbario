import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [checkingApi, setCheckingApi] = useState(true);

  const verifyApi = useCallback(async () => {
    setCheckingApi(true);
    try {
      await api.get('/');
      setApiOnline(true);
    } catch {
      setApiOnline(false);
    } finally {
      setCheckingApi(false);
    }
  }, []);

  useEffect(() => {
    verifyApi();
  }, [verifyApi]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login({ email: email.trim(), senha });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Falha ao autenticar na API.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-800 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-lg">
        <div className="bg-[#145338] px-6 py-5 text-white flex items-center justify-between gap-2">
          <div>
            <span className="text-xs uppercase tracking-wider text-emerald-200 font-semibold">
              Embrapa • Acesso Científico
            </span>
            <h1 className="text-xl font-bold mt-0.5">
              BAG &amp; Herbário Inteligente
            </h1>
          </div>

          <button
            type="button"
            onClick={verifyApi}
            title="Testar conexão com a API"
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer transition ${
              checkingApi
                ? 'bg-amber-100 text-amber-800 border-amber-300'
                : apiOnline
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-red-100 text-red-800 border-red-300'
            }`}
          >
            {checkingApi
              ? 'Conectando...'
              : apiOnline
                ? '● API Online'
                : '● API Offline'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-slate-600 mb-1"
            >
              E-mail institucional
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Digite seu e-mail"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#1d7a50] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="senha"
              className="block text-xs font-semibold text-slate-600 mb-1"
            >
              Senha
            </label>
            <input
              id="senha"
              name="senha"
              type="password"
              required
              autoComplete="current-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite sua senha"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#1d7a50] focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#1d7a50] hover:bg-[#16613f] disabled:opacity-60 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
          >
            {loading ? 'Autenticando...' : 'Entrar no Sistema'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default LoginPage;