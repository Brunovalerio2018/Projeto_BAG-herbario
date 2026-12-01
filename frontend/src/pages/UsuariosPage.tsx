import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { usuariosService } from '../services/usuarios.service';
import type { UsuarioAutenticado } from '../types/herbario';

const PERFIS_DISPONIVEIS = [
  'ADMIN',
  'CURADOR',
  'PESQUISADOR',
  'COLABORADOR',
  'CONSULTA',
];

function extrairMensagemErro(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const data = (err as { response?: { data?: { message?: unknown } } })
      .response?.data;
    const msg = data?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (typeof msg === 'string' && msg.trim()) return msg;
  }
  return fallback;
}

export function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<UsuarioAutenticado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroLista, setErroLista] = useState<string | null>(null);
  const [filtro, setFiltro] = useState('');

  // Estado do formulário de cadastro (POST /usuarios)
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState('PESQUISADOR');
  const [salvando, setSalvando] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState<{
    tipo: 'sucesso' | 'erro';
    texto: string;
  } | null>(null);

  const carregarUsuarios = useCallback(async () => {
    setCarregando(true);
    setErroLista(null);
    try {
      const lista = await usuariosService.listar();
      setUsuarios(lista);
    } catch (err) {
      setErroLista(
        extrairMensagemErro(
          err,
          'Não foi possível carregar os usuários (verifique o token ou a permissão do perfil em GET /usuarios).',
        ),
      );
      setUsuarios([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarUsuarios();
  }, [carregarUsuarios]);

  const usuariosFiltrados = useMemo(() => {
    const termo = filtro.trim().toLowerCase();
    if (!termo) return usuarios;
    return usuarios.filter(
      (u) =>
        u.nome?.toLowerCase().includes(termo) ||
        u.email?.toLowerCase().includes(termo) ||
        u.perfil?.toLowerCase().includes(termo),
    );
  }, [usuarios, filtro]);

  async function handleCadastrar(e: FormEvent) {
    e.preventDefault();
    setFeedbackForm(null);

    if (!nome.trim() || !email.trim() || !senha.trim()) {
      setFeedbackForm({
        tipo: 'erro',
        texto: 'Preencha nome, e-mail e senha para cadastrar.',
      });
      return;
    }

    setSalvando(true);
    try {
      await usuariosService.criar({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        perfil,
      });

      setNome('');
      setEmail('');
      setSenha('');
      setPerfil('PESQUISADOR');
      setFeedbackForm({
        tipo: 'sucesso',
        texto: 'Usuário cadastrado com sucesso no PostgreSQL.',
      });

      await carregarUsuarios();
    } catch (err) {
      setFeedbackForm({
        tipo: 'erro',
        texto: extrairMensagemErro(err, 'Erro ao cadastrar usuário.'),
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Cabeçalho */}
      <section className="bh-panel p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-xl shrink-0">
            👥
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--bh-brand-accent)]">
              Administração · <code className="font-mono">/usuarios</code>
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--bh-text-primary)] mt-0.5 tracking-tight">
              Usuários e Pesquisadores
            </h2>
            <p className="text-xs font-medium text-[var(--bh-text-muted)] mt-0.5">
              Consulta e cadastro de contas conectadas diretamente à API NestJS + PostgreSQL.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={carregarUsuarios}
          disabled={carregando}
          className="bh-btn bh-btn-sm bh-btn-info"
        >
          {carregando ? 'Atualizando...' : '↻ Atualizar lista'}
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Formulário de Cadastro (POST /usuarios) */}
        <section className="lg:col-span-4 bh-panel p-4 sm:p-5">
          <div className="pb-3 mb-4 border-b border-[var(--bh-border-subtle)]">
            <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
              Novo Usuário
            </h3>
            <p className="text-xs text-[var(--bh-text-muted)] mt-0.5">
              Envia <code className="font-mono">POST /usuarios</code> com validação no backend.
            </p>
          </div>

          <form onSubmit={handleCadastrar} className="space-y-3">
            <div>
              <label
                htmlFor="usuario-nome"
                className="block text-xs font-semibold text-[var(--bh-text-secondary)] mb-1"
              >
                Nome completo
              </label>
              <input
                id="usuario-nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Ana Cristina Mazzocato"
                className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="usuario-email"
                className="block text-xs font-semibold text-[var(--bh-text-secondary)] mb-1"
              >
                E-mail
              </label>
              <input
                id="usuario-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pesquisador@instituicao.br"
                className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="usuario-senha"
                className="block text-xs font-semibold text-[var(--bh-text-secondary)] mb-1"
              >
                Senha
              </label>
              <input
                id="usuario-senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Mínimo exigido pelo DTO"
                className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="usuario-perfil"
                className="block text-xs font-semibold text-[var(--bh-text-secondary)] mb-1"
              >
                Perfil
              </label>
              <select
                id="usuario-perfil"
                value={perfil}
                onChange={(e) => setPerfil(e.target.value)}
                className="bh-select !min-h-[2.25rem] !py-1.5 !text-xs"
              >
                {PERFIS_DISPONIVEIS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {feedbackForm && (
              <div
                role="alert"
                className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                  feedbackForm.tipo === 'sucesso'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {feedbackForm.texto}
              </div>
            )}

            <button
              type="submit"
              disabled={salvando}
              className="bh-btn bh-btn-primary w-full !text-xs"
            >
              {salvando ? 'Salvando...' : 'Cadastrar Usuário'}
            </button>
          </form>
        </section>

        {/* Listagem (GET /usuarios) */}
        <section className="lg:col-span-8 bh-panel p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--bh-border-subtle)]">
            <div>
              <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
                Usuários Cadastrados ({usuariosFiltrados.length})
              </h3>
              <p className="text-xs text-[var(--bh-text-muted)]">
                Retorno de <code className="font-mono">GET /usuarios</code>
              </p>
            </div>

            <input
              type="text"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              placeholder="Buscar por nome, e-mail ou perfil..."
              aria-label="Buscar usuários"
              className="bh-input !min-h-[2.1rem] !py-1.5 !text-xs w-full sm:w-64"
            />
          </div>

          {erroLista && (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800"
            >
              {erroLista}
            </div>
          )}

          {carregando ? (
            <p className="text-xs text-[var(--bh-text-muted)] py-8 text-center">
              Carregando usuários do banco...
            </p>
          ) : usuariosFiltrados.length === 0 ? (
            <p className="text-xs text-[var(--bh-text-muted)] py-8 text-center">
              Nenhum usuário exibido no momento.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--bh-border-subtle)]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--bh-bg-subtle)] border-b border-[var(--bh-border-subtle)] text-[var(--bh-text-muted)] uppercase text-[11px]">
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Nome</th>
                    <th className="py-2.5 px-3">E-mail</th>
                    <th className="py-2.5 px-3">Perfil</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-[var(--bh-bg-surface)]">
                  {usuariosFiltrados.map((u) => {
                    const ativo = u.ativo !== false;
                    return (
                      <tr
                        key={u.id}
                        className="hover:bg-[var(--bh-bg-hover)] transition"
                      >
                        <td className="py-2.5 px-3 font-mono text-[var(--bh-text-muted)]">
                          #{u.id}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[var(--bh-text-primary)]">
                          {u.nome}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--bh-text-secondary)]">
                          {u.email}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[var(--bh-brand-accent)] border border-emerald-200">
                            {u.perfil}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                              ativo
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {ativo ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default UsuariosPage;