import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useState,
} from 'react';
import {
  anexarAvatarVinculadoAoId,
  lerAvatarDoUsuario,
  salvarAvatarDoUsuario,
  type UsuarioComAvatar,
  usuariosService,
} from '../services/usuarios.service';
import type { ModuloAtivo } from '../types/herbario';

interface PerfilUsuarioPageProps {
  usuarioInicial?: UsuarioComAvatar | null;
  onAtualizarUsuario?: (usuario: UsuarioComAvatar) => void;
  onNavegar: (modulo: ModuloAtivo) => void;
  onLogout: () => void;
}

const TAMANHO_MAXIMO_BYTES = 1.5 * 1024 * 1024; // 1.5 MB para caber com folga no localStorage

function formatarCpfMascarado(cpf?: string): string {
  if (!cpf) return '—';
  const digitos = cpf.replace(/\D/g, '');
  if (digitos.length !== 11) return cpf.trim() || '—';
  return `***.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-**`;
}

function obterDescricaoPerfil(perfil?: string): {
  titulo: string;
  resumo: string;
  permissoes: string[];
} {
  switch (perfil?.toUpperCase()) {
    case 'ADMIN':
      return {
        titulo: 'Administrador',
        resumo:
          'Acesso administrativo ao sistema, contas de usuários e configurações.',
        permissoes: [
          'Consultar sessão ativa (/auth/me)',
          'Listar e cadastrar usuários (/usuarios)',
          'Acessar configurações gerais e módulos do sistema',
        ],
      };
    case 'CURADOR':
      return {
        titulo: 'Curador(a)',
        resumo:
          'Curadoria técnica de coleções, acessos do BAG e registros do Herbário.',
        permissoes: [
          'Consultar sessão ativa (/auth/me)',
          'Acompanhar registros, coletas, fotos e fichas científicas',
          'Utilizar pesquisa avançada, planilhas e assistente de consulta',
        ],
      };
    case 'COLABORADOR':
      return {
        titulo: 'Colaborador(a)',
        resumo:
          'Apoio operacional a registros, arquivos e fluxos de trabalho autorizados.',
        permissoes: [
          'Consultar sessão ativa (/auth/me)',
          'Navegar pelos módulos habilitados do acervo',
          'Consultar relatórios e documentação permitida',
        ],
      };
    default:
      return {
        titulo: 'Pesquisador(a)',
        resumo:
          'Consulta e trabalho científico nos módulos e registros autorizados.',
        permissoes: [
          'Consultar sessão ativa (/auth/me)',
          'Pesquisar espécies, acessos, documentos e planilhas',
          'Interagir com o fluxo de consulta assistida',
        ],
      };
  }
}

function obterIniciais(nome?: string, email?: string): string {
  const base = nome?.trim() || email?.trim() || 'BH';
  if (base.includes('@') && !nome?.trim()) {
    return base.slice(0, 2).toUpperCase();
  }
  const partes = base.split(/\s+/).filter(Boolean);
  return (
    partes
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase() || 'BH'
  );
}

export function PerfilUsuarioPage({
  usuarioInicial = null,
  onAtualizarUsuario,
  onNavegar,
  onLogout,
}: PerfilUsuarioPageProps) {
  const hidratadoInicial = anexarAvatarVinculadoAoId(usuarioInicial);

  const [usuario, setUsuario] = useState<UsuarioComAvatar | null>(
    hidratadoInicial,
  );
  const [carregando, setCarregando] = useState(!usuarioInicial);
  const [erroSessao, setErroSessao] = useState<string | null>(null);

  const [nomeEditado, setNomeEditado] = useState(
    hidratadoInicial?.nome ?? '',
  );
  const [emailEditado, setEmailEditado] = useState(
    hidratadoInicial?.email ?? '',
  );
  const [unidadeEditada, setUnidadeEditada] = useState(
    hidratadoInicial?.unidade ?? 'Embrapa · Bagé - RS',
  );
  const [avatarEditado, setAvatarEditado] = useState<string>(
    hidratadoInicial?.avatarUrl ?? '',
  );
  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState<{
    tipo: 'sucesso' | 'erro';
    texto: string;
  } | null>(null);

  useEffect(() => {
    let ativo = true;

    if (usuarioInicial) {
      const hidratado = anexarAvatarVinculadoAoId(usuarioInicial);
      setUsuario((atual) => ({
        ...(atual ?? {}),
        ...hidratado,
      }));
      setNomeEditado(hidratado?.nome ?? '');
      setEmailEditado(hidratado?.email ?? '');
      if (hidratado?.unidade) {
        setUnidadeEditada(hidratado.unidade);
      }
      setAvatarEditado(hidratado?.avatarUrl ?? '');
    }

    async function sincronizarSessao() {
      setCarregando(true);
      setErroSessao(null);

      try {
        const me = await usuariosService.me();
        if (!ativo) return;

        const avatarPersistido = lerAvatarDoUsuario(me);
        const usuarioCompleto: UsuarioComAvatar = {
          ...(usuarioInicial ?? {}),
          ...me,
          unidade:
            me.unidade ??
            usuarioInicial?.unidade ??
            'Embrapa · Bagé - RS',
          avatarUrl: avatarPersistido,
        };

        setUsuario(usuarioCompleto);
        setNomeEditado(usuarioCompleto.nome ?? '');
        setEmailEditado(usuarioCompleto.email ?? '');
        setUnidadeEditada(usuarioCompleto.unidade ?? 'Embrapa · Bagé - RS');
        setAvatarEditado(avatarPersistido);
      } catch {
        if (!ativo) return;
        if (usuarioInicial) {
          setErroSessao(
            'Não foi possível revalidar /auth/me agora; exibindo dados da sessão atual.',
          );
        } else {
          setErroSessao('Sessão não encontrada em /auth/me.');
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void sincronizarSessao();
    return () => {
      ativo = false;
    };
  }, [usuarioInicial?.id]);

  function handleSelecionarArquivoFoto(event: ChangeEvent<HTMLInputElement>) {
    setFeedback(null);
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;

    if (!arquivo.type.startsWith('image/')) {
      setFeedback({
        tipo: 'erro',
        texto: 'Selecione um arquivo de imagem válido (JPG, PNG, WEBP, etc.).',
      });
      event.target.value = '';
      return;
    }

    if (arquivo.size > TAMANHO_MAXIMO_BYTES) {
      setFeedback({
        tipo: 'erro',
        texto: 'A imagem deve ter no máximo 1,5 MB para salvar no navegador.',
      });
      event.target.value = '';
      return;
    }

    const leitor = new FileReader();
    leitor.onload = () => {
      if (typeof leitor.result === 'string') {
        setAvatarEditado(leitor.result);
        setFeedback({
          tipo: 'sucesso',
          texto:
            'Foto carregada na prévia. Clique em "Salvar alterações" para aplicar.',
        });
      }
    };
    leitor.onerror = () => {
      setFeedback({
        tipo: 'erro',
        texto: 'Erro ao ler o arquivo da foto.',
      });
    };
    leitor.readAsDataURL(arquivo);
  }

  function handleRemoverFoto() {
    setAvatarEditado('');
    setFeedback({
      tipo: 'sucesso',
      texto:
        'Foto removida do rascunho. Clique em "Salvar alterações" para confirmar.',
    });
  }

  function handleSalvarPerfil(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!nomeEditado.trim() || !emailEditado.trim()) {
      setFeedback({
        tipo: 'erro',
        texto: 'Informe nome e e-mail antes de salvar.',
      });
      return;
    }

    const idAlvo = usuario?.id ?? usuarioInicial?.id;
    if (idAlvo === undefined || idAlvo === null) {
      setFeedback({
        tipo: 'erro',
        texto: 'Erro: ID do usuário logado não encontrado para vincular a foto.',
      });
      return;
    }

    setSalvando(true);
    try {
      const fotoFinal = avatarEditado.trim();
      salvarAvatarDoUsuario(idAlvo, fotoFinal);

      const atualizado: UsuarioComAvatar = {
        ...(usuario ?? {}),
        ...(usuarioInicial ?? {}),
        id: idAlvo,
        nome: nomeEditado.trim(),
        email: emailEditado.trim(),
        unidade: unidadeEditada.trim(),
        avatarUrl: fotoFinal,
      };

      setUsuario(atualizado);
      onAtualizarUsuario?.(atualizado);

      setFeedback({
        tipo: 'sucesso',
        texto: `Salvo para o ID #${idAlvo}! Atualizado no perfil completo e no canto superior direito.`,
      });
    } catch (err) {
      setFeedback({
        tipo: 'erro',
        texto:
          err instanceof Error
            ? `Erro ao salvar foto: ${err.message}`
            : 'Erro ao salvar a foto no navegador.',
      });
    } finally {
      setSalvando(false);
    }
  }

  const infoPerfil = obterDescricaoPerfil(usuario?.perfil);
  const nomeVisivel = usuario?.nome || nomeEditado || 'Usuário Autenticado';
  const emailVisivel = usuario?.email || emailEditado || 'E-mail não informado';
  const iniciais = obterIniciais(
    nomeEditado || usuario?.nome,
    emailEditado || usuario?.email,
  );
  const estaAtivo = usuario?.ativo !== false;
  const fotoTopoPerfil = usuario?.avatarUrl || avatarEditado || '';

  return (
    <div className="space-y-4">
      <section className="bh-panel flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-4">
          {fotoTopoPerfil ? (
            <img
              src={fotoTopoPerfil}
              alt={nomeVisivel}
              style={{
                width: 64,
                height: 64,
                objectFit: 'cover',
                borderRadius: 16,
              }}
              className="shrink-0 border-2 border-[var(--bh-brand-accent)] shadow-[var(--bh-shadow-sm)]"
            />
          ) : (
            <div
              style={{ width: 64, height: 64, borderRadius: 16 }}
              className="flex shrink-0 items-center justify-center bg-[var(--bh-brand-accent)] text-lg font-extrabold text-white shadow-[var(--bh-shadow-sm)]"
            >
              {iniciais}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bh-badge bh-badge-green">
                Perfil Completo do Usuário
              </span>
              {usuario?.perfil && (
                <span className="bh-badge bh-badge-blue">
                  {infoPerfil.titulo} ({usuario.perfil})
                </span>
              )}
              <span
                className={`bh-badge ${
                  estaAtivo ? 'bh-badge-green' : 'bh-badge-amber'
                }`}
              >
                {estaAtivo ? 'Conta Ativa' : 'Conta Inativa'}
              </span>
            </div>

            <h2 className="mt-1 truncate text-lg font-bold text-[var(--bh-text-primary)] sm:text-xl">
              {carregando ? 'Carregando perfil...' : nomeVisivel}
            </h2>

            <p className="truncate text-xs font-medium text-[var(--bh-text-muted)]">
              {emailVisivel}
              {usuario?.username
                ? ` · @${usuario.username.replace(/^@/, '')}`
                : ''}
              {usuario?.id !== undefined ? ` · ID #${usuario.id}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavegar('dashboard')}
            className="bh-btn bh-btn-sm bh-btn-secondary"
          >
            ← Dashboard
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="bh-btn bh-btn-sm bh-btn-danger"
          >
            🚪 Sair da sessão
          </button>
        </div>
      </section>

      {erroSessao && (
        <div
          role="alert"
          className="rounded-xl border border-[rgba(180,83,9,0.25)] bg-[var(--bh-bg-tint-amber)] px-4 py-3 text-xs font-semibold text-[var(--bh-brand-copper)]"
        >
          {erroSessao}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <section className="bh-panel space-y-4 p-4 sm:p-5 lg:col-span-5">
          <div className="border-b border-[var(--bh-border-subtle)] pb-3">
            <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
              Informações Completas da Conta
            </h3>
            <p className="mt-0.5 text-xs text-[var(--bh-text-muted)]">
              Dados vinculados ao ID do usuário logado
            </p>
          </div>

          <dl className="divide-y divide-[var(--bh-border-subtle)] text-xs">
            <div className="flex items-center justify-between gap-2 py-2">
              <dt className="font-medium text-[var(--bh-text-muted)]">ID</dt>
              <dd className="font-semibold text-[var(--bh-text-primary)] tabular-nums">
                {usuario?.id !== undefined ? `#${usuario.id}` : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 py-2">
              <dt className="font-medium text-[var(--bh-text-muted)]">Nome</dt>
              <dd className="text-right font-semibold text-[var(--bh-text-primary)]">
                {nomeVisivel}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 py-2">
              <dt className="font-medium text-[var(--bh-text-muted)]">E-mail</dt>
              <dd className="text-right font-semibold break-all text-[var(--bh-text-primary)]">
                {emailVisivel}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 py-2">
              <dt className="font-medium text-[var(--bh-text-muted)]">
                Usuário
              </dt>
              <dd className="text-right font-semibold text-[var(--bh-text-primary)]">
                {usuario?.username
                  ? `@${usuario.username.replace(/^@/, '')}`
                  : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 py-2">
              <dt className="font-medium text-[var(--bh-text-muted)]">CPF</dt>
              <dd className="text-right font-semibold text-[var(--bh-text-primary)] tabular-nums">
                {formatarCpfMascarado(usuario?.cpf)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 py-2">
              <dt className="font-medium text-[var(--bh-text-muted)]">Perfil</dt>
              <dd className="text-right font-semibold text-[var(--bh-brand-accent)]">
                {infoPerfil.titulo} ({usuario?.perfil || 'PESQUISADOR'})
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 py-2">
              <dt className="font-medium text-[var(--bh-text-muted)]">
                Unidade
              </dt>
              <dd className="text-right font-semibold text-[var(--bh-text-primary)]">
                {unidadeEditada || '—'}
              </dd>
            </div>
          </dl>

          <div className="space-y-2 rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-surface)] p-3.5">
            <p className="text-xs font-bold text-[var(--bh-text-primary)]">
              Escopo do perfil — {infoPerfil.titulo}
            </p>
            <p className="text-xs leading-relaxed text-[var(--bh-text-secondary)]">
              {infoPerfil.resumo}
            </p>
            <ul className="space-y-1.5 pt-1 text-xs text-[var(--bh-text-secondary)]">
              {infoPerfil.permissoes.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="font-bold text-[var(--bh-brand-accent)]">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bh-panel space-y-4 p-4 sm:p-5 lg:col-span-7">
          <div className="border-b border-[var(--bh-border-subtle)] pb-3">
            <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
              Configurações do Perfil e Foto
            </h3>
            <p className="mt-0.5 text-xs text-[var(--bh-text-muted)]">
              Altere a foto e salve para vincular ao seu ID no perfil e no topo.
            </p>
          </div>

          <form onSubmit={handleSalvarPerfil} className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-surface)] p-3.5">
              {avatarEditado ? (
                <img
                  src={avatarEditado}
                  alt="Prévia da foto de perfil"
                  style={{
                    width: 64,
                    height: 64,
                    objectFit: 'cover',
                    borderRadius: '9999px',
                  }}
                  className="shrink-0 border-2 border-[var(--bh-brand-accent)]"
                />
              ) : (
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: '9999px',
                  }}
                  className="flex shrink-0 items-center justify-center bg-[var(--bh-brand-accent)] text-base font-extrabold text-white"
                >
                  {iniciais}
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-xs font-bold text-[var(--bh-text-primary)]">
                  Foto vinculada ao ID{' '}
                  {usuario?.id !== undefined ? `#${usuario.id}` : ''}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="bh-btn bh-btn-sm bh-btn-secondary cursor-pointer">
                    📷 Escolher foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSelecionarArquivoFoto}
                      className="sr-only"
                    />
                  </label>

                  {avatarEditado && (
                    <button
                      type="button"
                      onClick={handleRemoverFoto}
                      className="bh-btn bh-btn-sm bh-btn-danger"
                    >
                      Remover foto
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[var(--bh-text-muted)]">
                  JPG, PNG, WEBP · Máx. 1,5 MB.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="perfil-nome"
                  className="mb-1 block text-xs font-semibold text-[var(--bh-text-secondary)]"
                >
                  Nome completo
                </label>
                <input
                  id="perfil-nome"
                  type="text"
                  value={nomeEditado}
                  onChange={(e) => setNomeEditado(e.target.value)}
                  placeholder="Seu nome completo"
                  className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="perfil-email"
                  className="mb-1 block text-xs font-semibold text-[var(--bh-text-secondary)]"
                >
                  E-mail institucional
                </label>
                <input
                  id="perfil-email"
                  type="email"
                  value={emailEditado}
                  onChange={(e) => setEmailEditado(e.target.value)}
                  placeholder="usuario@embrapa.br"
                  className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="perfil-unidade"
                className="mb-1 block text-xs font-semibold text-[var(--bh-text-secondary)]"
              >
                Unidade / Laboratório / Coleção
              </label>
              <input
                id="perfil-unidade"
                type="text"
                value={unidadeEditada}
                onChange={(e) => setUnidadeEditada(e.target.value)}
                placeholder="Ex.: Embrapa Pecuária Sul · Bagé - RS"
                className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs"
              />
            </div>

            {feedback && (
              <div
                role="alert"
                className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                  feedback.tipo === 'sucesso'
                    ? 'border border-[rgba(19,111,71,0.25)] bg-[var(--bh-bg-tint-green)] text-[var(--bh-brand-primary)]'
                    : 'border border-rose-300 bg-rose-50 text-rose-800'
                }`}
              >
                {feedback.texto}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onNavegar('configuracoes')}
                  className="bh-btn bh-btn-sm bh-btn-secondary"
                >
                  ⚙️ Configurações
                </button>
                <button
                  type="button"
                  onClick={() => onNavegar('assistente-ia')}
                  className="bh-btn bh-btn-sm bh-btn-secondary"
                >
                  🤖 Assistente IA
                </button>
              </div>

              <button
                type="submit"
                disabled={salvando}
                className="bh-btn bh-btn-sm bh-btn-primary"
              >
                {salvando ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default PerfilUsuarioPage;