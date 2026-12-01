import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import api from '../config/api';
import { useAuth } from '../context/AuthContext';
import '../styles/layout.css';

const SAVED_EMAIL_KEY = '@bag_herbario:saved_email';

type ApiConnectionState = 'checking' | 'online' | 'reconnecting' | 'offline';

function EmbrapaLogoProvisorio({
  variant = 'light',
}: {
  variant?: 'light' | 'dark';
}) {
  const isDarkBg = variant === 'dark';

  return (
    <div className="bh-brand-lockup">
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="bh-brand-emblem"
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="9"
          fill={isDarkBg ? '#ffffff' : '#0b4f8a'}
        />
        <path
          d="M9 12.5H26.5M9 18H23.5M9 23.5H26.5"
          stroke={isDarkBg ? '#0b4f8a' : '#ffffff'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M20.5 15.2C24.5 14.8 27.2 16.8 27.5 20.5C23.8 20.8 21.1 19 20.5 15.2Z"
          fill="#22c55e"
        />
      </svg>

      <div className="bh-brand-copy">
        <span
          className={`bh-brand-title ${isDarkBg ? 'bh-brand-title-light' : ''}`}
        >
          Embrapa
        </span>
        <span
          className={`bh-brand-subtitle ${isDarkBg ? 'bh-brand-subtitle-light' : ''}`}
        >
          BAG &amp; Herbário Inteligente
        </span>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [salvarEmail, setSalvarEmail] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiState, setApiState] = useState<ApiConnectionState>('checking');
  const [lastCheckedAt, setLastCheckedAt] = useState<string>('--:--:--');
  const [bookOpen, setBookOpen] = useState(true);
  const [submitPulse, setSubmitPulse] = useState(false);

  const consecutiveFailuresRef = useRef(0);
  const wasOnlineRef = useRef(false);
  const checkingRef = useRef(false);

  const verifyApi = useCallback(async (showCheckingBadge = false) => {
    if (checkingRef.current) return;
    checkingRef.current = true;

    if (showCheckingBadge && !wasOnlineRef.current) {
      setApiState('checking');
    }

    try {
      await api.get('/', { timeout: 2200 });
      consecutiveFailuresRef.current = 0;
      wasOnlineRef.current = true;
      setApiState('online');
      setLastCheckedAt(new Date().toLocaleTimeString('pt-BR'));
    } catch {
      consecutiveFailuresRef.current += 1;
      setLastCheckedAt(new Date().toLocaleTimeString('pt-BR'));

      if (wasOnlineRef.current && consecutiveFailuresRef.current < 2) {
        setApiState('reconnecting');
      } else {
        setApiState('offline');
      }
    } finally {
      checkingRef.current = false;
    }
  }, []);

  useEffect(() => {
    const openTimer = window.setTimeout(() => setBookOpen(false), 760);

    const savedEmail = localStorage.getItem(SAVED_EMAIL_KEY);
    if (savedEmail) {
      setEmail(savedEmail);
      setSalvarEmail(true);
    }

    return () => window.clearTimeout(openTimer);
  }, []);

  useEffect(() => {
    let active = true;
    let timerId: number | undefined;

    async function pollLoop() {
      if (!active) return;
      await verifyApi(!wasOnlineRef.current);
      if (!active) return;

      const delay = apiState === 'online' ? 4000 : 2000;
      timerId = window.setTimeout(pollLoop, delay);
    }

    pollLoop();

    function handleFocusOrVisible() {
      if (document.visibilityState === 'visible') {
        void verifyApi(false);
      }
    }

    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);

    return () => {
      active = false;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
    };
  }, [verifyApi, apiState]);

  function triggerSubmitPulse() {
    setSubmitPulse(false);
    requestAnimationFrame(() => {
      setSubmitPulse(true);
      window.setTimeout(() => setSubmitPulse(false), 540);
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    triggerSubmitPulse();
    setError(null);

    const emailLimpo = email.trim();
    if (!emailLimpo || !senha) {
      setError('Preencha o e-mail institucional e a senha.');
      return;
    }

    setLoading(true);
    try {
      await login({ email: emailLimpo, senha });

      if (salvarEmail) {
        localStorage.setItem(SAVED_EMAIL_KEY, emailLimpo);
      } else {
        localStorage.removeItem(SAVED_EMAIL_KEY);
      }
    } catch (err: unknown) {
      const apiMessage =
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === 'string'
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : null;

      setError(
        apiMessage ||
          (err instanceof Error
            ? err.message
            : 'Falha ao autenticar na API. Verifique suas credenciais.'),
      );
    } finally {
      setLoading(false);
    }
  }

  const spreadClassName = [
    'bh-book-spread',
    bookOpen ? 'bh-book-open' : '',
    submitPulse ? 'bh-book-pulse' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const apiBadgeConfig =
    apiState === 'checking'
      ? { className: 'bh-api-badge bh-api-badge-checking', label: 'Verificando API' }
      : apiState === 'online'
        ? { className: 'bh-api-badge bh-api-badge-online', label: 'API Online' }
        : apiState === 'reconnecting'
          ? {
              className: 'bh-api-badge bh-api-badge-reconnecting',
              label: 'Reconectando',
            }
          : { className: 'bh-api-badge bh-api-badge-offline', label: 'API Offline' };

  return (
    <div className="bh-book-stage">
      <div className={spreadClassName}>
        <section
          className="bh-book-page-left"
          aria-label="Capa e sumário do caderno científico"
        >
          <div>
            <EmbrapaLogoProvisorio variant="dark" />

            <div className="bh-book-notes">
              <p className="bh-book-kicker">Caderno de Acervo Científico</p>
              <h1 className="bh-book-heading">
                Banco Ativo de Germoplasma &amp; Herbário
              </h1>
              <p className="bh-book-lead">
                Acesso unificado a registros botânicos, exsicatas, coletas de
                campo, documentação técnica e apoio documental com inteligência.
              </p>

              <div className="bh-book-note-item">
                <p className="bh-book-note-title">Herbário &amp; Coletas</p>
                <p className="bh-book-note-desc">
                  Consulta de espécies, localidades, responsáveis e imagens do
                  acervo.
                </p>
              </div>

              <div className="bh-book-note-item">
                <p className="bh-book-note-title">Banco Ativo de Germoplasma</p>
                <p className="bh-book-note-desc">
                  Rastreabilidade de acessos, caracterizações e planilhas
                  técnicas.
                </p>
              </div>
            </div>
          </div>

          <div className="bh-book-folio">
            <span>Edição Digital · Acervo Botânico</span>
            <span>Verificação: {lastCheckedAt}</span>
          </div>
        </section>

        <section
          className={`bh-book-page-right ${bookOpen ? 'bh-page-turn' : ''}`}
          aria-label="Autenticação no sistema"
        >
          <div className="bh-login-header">
            <div>
              <h2 className="bh-login-title">Entrar no Sistema</h2>
              <p className="bh-login-subtitle">
                Informe suas credenciais para abrir o painel de pesquisa.
              </p>
            </div>

            <span className={apiBadgeConfig.className} title="Status da API">
              <span className="bh-api-dot" aria-hidden="true" />
              <span>{apiBadgeConfig.label}</span>
            </span>
          </div>

          <form onSubmit={handleSubmit} className="bh-login-form" noValidate>
            <div className="bh-field-group">
              <label htmlFor="login-email" className="bh-field-label">
                E-mail institucional
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@embrapa.br"
                disabled={loading}
                className="bh-input"
              />
            </div>

            <div className="bh-field-group">
              <label htmlFor="login-senha" className="bh-field-label">
                Senha
              </label>
              <div className="bh-password-wrap">
                <input
                  id="login-senha"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Digite sua senha"
                  disabled={loading}
                  className="bh-input bh-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={loading}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="bh-password-toggle"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="bh-login-options">
              <label className="bh-checkbox-label">
                <input
                  type="checkbox"
                  checked={salvarEmail}
                  onChange={(e) => setSalvarEmail(e.target.checked)}
                  disabled={loading}
                />
                <span>Lembrar e-mail neste navegador</span>
              </label>
            </div>

            {error && (
              <div role="alert" className="bh-login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="bh-btn bh-btn-primary bh-login-submit"
            >
              {loading ? 'Autenticando...' : 'Entrar no Sistema'}
            </button>
          </form>

          <div className="bh-login-footer-note">
            <span>BAG &amp; Herbário Inteligente</span>
            <span>Acesso restrito a usuários autorizados</span>
          </div>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;