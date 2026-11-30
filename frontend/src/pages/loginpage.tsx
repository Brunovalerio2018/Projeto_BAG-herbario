import { type FormEvent, useCallback, useEffect, useState } from 'react';
import api from '../config/api';
import { useAuth } from '../context/AuthContext';
import '../styles/layout.css';

const SAVED_EMAIL_KEY = '@bag_herbario:saved_email';
const FONT_STACK =
  "'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";

function EmbrapaLogoProvisorio({
  variant = 'light',
}: {
  variant?: 'light' | 'dark';
}) {
  const isDarkBg = variant === 'dark';

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.65rem',
        userSelect: 'none',
      }}
    >
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0 }}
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

      <div>
        <span
          style={{
            display: 'block',
            fontSize: '1.2rem',
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.025em',
            color: isDarkBg ? '#ffffff' : '#0b4f8a',
          }}
        >
          Embrapa
        </span>
        <span
          style={{
            display: 'block',
            marginTop: '0.2rem',
            fontSize: '0.6875rem',
            fontWeight: 600,
            letterSpacing: '-0.01em',
            color: isDarkBg ? '#a7f3d0' : '#15803d',
          }}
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
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [checkingApi, setCheckingApi] = useState(true);
  const [focusedField, setFocusedField] = useState<'email' | 'senha' | null>(
    null,
  );
  const [mounted, setMounted] = useState(false);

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
    const rafId = requestAnimationFrame(() => setMounted(true));
    verifyApi();

    const savedEmail = localStorage.getItem(SAVED_EMAIL_KEY);
    if (savedEmail) {
      setEmail(savedEmail);
      setSalvarEmail(true);
    }

    return () => cancelAnimationFrame(rafId);
  }, [verifyApi]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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

  function inputStyle(campo: 'email' | 'senha') {
    const ativo = focusedField === campo;
    return {
      width: '100%',
      fontFamily: FONT_STACK,
      WebkitFontSmoothing: 'antialiased' as const,
      borderRadius: '10px',
      border: ativo ? '1px solid #187049' : '1px solid #cbd5e1',
      backgroundColor: ativo ? '#ffffff' : '#f8fafc',
      boxShadow: ativo ? '0 0 0 3px rgba(24, 112, 73, 0.14)' : 'none',
      padding: '0.7rem 0.9rem',
      fontSize: '0.9375rem',
      fontWeight: 400,
      color: '#0f172a',
      boxSizing: 'border-box' as const,
      outline: 'none',
      transition:
        'border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease',
    };
  }

  return (
    <div
      className="bh-login-transparent-stage"
      style={{ fontFamily: FONT_STACK }}
    >
      <div
        className="bh-login-neon-frame"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted
            ? 'translateY(0) scale(1)'
            : 'translateY(10px) scale(0.99)',
          transition:
            'opacity 320ms ease, transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div className="bh-login-neon-card">
          {/* Painel Esquerdo — Identidade Institucional */}
          <section
            style={{
              background:
                'linear-gradient(160deg, rgba(15, 76, 52, 0.92) 0%, rgba(20, 83, 56, 0.9) 55%, rgba(24, 112, 73, 0.88) 100%)',
              color: '#ffffff',
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1.5rem',
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                }}
              >
                <EmbrapaLogoProvisorio variant="dark" />

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    backgroundColor: 'rgba(255, 255, 255, 0.14)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '9999px',
                    padding: '0.3rem 0.8rem',
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: '#d1fae5',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '9999px',
                      backgroundColor: '#6ee7b7',
                      boxShadow: '0 0 8px rgba(110, 231, 183, 0.8)',
                    }}
                  />
                  Acesso Científico
                </span>
              </div>

              <h2
                style={{
                  marginTop: '1.25rem',
                  fontSize: '1.65rem',
                  fontWeight: 800,
                  lineHeight: 1.18,
                  letterSpacing: '-0.02em',
                  color: '#ffffff',
                }}
              >
                BAG &amp; Herbário Inteligente
              </h2>

              <p
                style={{
                  marginTop: '0.75rem',
                  fontSize: '0.9375rem',
                  fontWeight: 400,
                  lineHeight: 1.6,
                  color: '#ecfdf5',
                }}
              >
                Gestão integrada de acessos do banco de germoplasma, exsicatas
                do herbário, registros de coleta e documentação técnica.
              </p>

              <div
                style={{
                  marginTop: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  fontSize: '0.8125rem',
                }}
              >
                <div
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    borderRadius: '10px',
                    padding: '0.8rem 0.95rem',
                    transition:
                      'transform 180ms ease, background-color 180ms ease',
                  }}
                >
                  <div style={{ fontWeight: 700, color: '#ffffff' }}>
                    🧬 Banco Ativo de Germoplasma (BAG)
                  </div>
                  <div
                    style={{
                      color: '#d1fae5',
                      marginTop: '0.2rem',
                      lineHeight: 1.45,
                    }}
                  >
                    Acessos, caracterização e registros de campo
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    borderRadius: '10px',
                    padding: '0.8rem 0.95rem',
                    transition:
                      'transform 180ms ease, background-color 180ms ease',
                  }}
                >
                  <div style={{ fontWeight: 700, color: '#ffffff' }}>
                    🌿 Herbário Científico
                  </div>
                  <div
                    style={{
                      color: '#d1fae5',
                      marginTop: '0.2rem',
                      lineHeight: 1.45,
                    }}
                  >
                    Espécies, imagens, planilhas e fichas técnicas
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                paddingTop: '1rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.18)',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                fontWeight: 500,
                color: '#d1fae5',
              }}
            >
              <span>Equipe autorizada</span>
              <span>Bagé • RS</span>
            </div>
          </section>

          {/* Painel Direito — Formulário de Autenticação */}
          <section
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.88)',
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.75rem',
                paddingBottom: '1rem',
                marginBottom: '1.25rem',
                borderBottom: '1px solid #f1f5f9',
              }}
            >
              <div>
                <EmbrapaLogoProvisorio variant="light" />
                <h3
                  style={{
                    marginTop: '0.85rem',
                    fontSize: '1.3rem',
                    fontWeight: 700,
                    letterSpacing: '-0.015em',
                    color: '#0f172a',
                  }}
                >
                  Entrar no Sistema
                </h3>
                <p
                  style={{
                    marginTop: '0.25rem',
                    fontSize: '0.8125rem',
                    lineHeight: 1.5,
                    color: '#64748b',
                  }}
                >
                  Informe suas credenciais para acessar o painel e os acervos.
                </p>
              </div>

              <button
                type="button"
                onClick={verifyApi}
                disabled={checkingApi}
                title="Testar conexão com a API"
                style={{
                  flexShrink: 0,
                  fontFamily: FONT_STACK,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  borderRadius: '9999px',
                  padding: '0.35rem 0.8rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: checkingApi ? 'default' : 'pointer',
                  transition: 'background-color 180ms ease, transform 150ms ease',
                  border: checkingApi
                    ? '1px solid #fde68a'
                    : apiOnline
                      ? '1px solid #a7f3d0'
                      : '1px solid #fecaca',
                  backgroundColor: checkingApi
                    ? '#fffbeb'
                    : apiOnline
                      ? '#ecfdf5'
                      : '#fef2f2',
                  color: checkingApi
                    ? '#92400e'
                    : apiOnline
                      ? '#065f46'
                      : '#b91c1c',
                }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '9999px',
                    backgroundColor: checkingApi
                      ? '#f59e0b'
                      : apiOnline
                        ? '#10b981'
                        : '#ef4444',
                  }}
                />
                {checkingApi
                  ? 'Verificando...'
                  : apiOnline
                    ? 'API Online'
                    : 'API Offline'}
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <div>
                <label
                  htmlFor="email"
                  style={{
                    display: 'block',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: '#334155',
                    marginBottom: '0.4rem',
                  }}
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
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@embrapa.br"
                  style={inputStyle('email')}
                />
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.4rem',
                  }}
                >
                  <label
                    htmlFor="senha"
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: '#334155',
                    }}
                  >
                    Senha
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{
                      fontFamily: FONT_STACK,
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#187049',
                      cursor: 'pointer',
                      transition: 'opacity 150ms ease',
                    }}
                  >
                    {showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  </button>
                </div>

                <input
                  id="senha"
                  name="senha"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={senha}
                  onFocus={() => setFocusedField('senha')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Digite sua senha"
                  style={inputStyle('senha')}
                />
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.8125rem',
                  fontWeight: 400,
                  color: '#475569',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                <input
                  type="checkbox"
                  checked={salvarEmail}
                  onChange={(e) => setSalvarEmail(e.target.checked)}
                />
                <span>Salvar e-mail neste navegador</span>
              </label>

              {apiOnline === false && !checkingApi && (
                <div
                  role="alert"
                  style={{
                    borderRadius: '10px',
                    border: '1px solid #fde68a',
                    backgroundColor: '#fffbeb',
                    padding: '0.7rem 0.9rem',
                    fontSize: '0.8125rem',
                    color: '#78350f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <span>API indisponível no backend. Verifique a porta 3000.</span>
                  <button
                    type="button"
                    onClick={verifyApi}
                    style={{
                      fontFamily: FONT_STACK,
                      background: 'none',
                      border: 'none',
                      fontWeight: 700,
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      color: 'inherit',
                    }}
                  >
                    Testar
                  </button>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  style={{
                    borderRadius: '10px',
                    border: '1px solid #fecaca',
                    backgroundColor: '#fef2f2',
                    padding: '0.7rem 0.9rem',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: '#b91c1c',
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  fontFamily: FONT_STACK,
                  WebkitFontSmoothing: 'antialiased',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: '#187049',
                  color: '#ffffff',
                  padding: '0.78rem 1rem',
                  fontSize: '0.9375rem',
                  fontWeight: 700,
                  letterSpacing: '0.01em',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.65 : 1,
                  boxShadow: '0 4px 12px rgba(24, 112, 73, 0.22)',
                  transition:
                    'background-color 160ms ease, transform 140ms ease, opacity 160ms ease, box-shadow 160ms ease',
                }}
              >
                {loading ? 'Autenticando...' : 'Entrar no Sistema'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;