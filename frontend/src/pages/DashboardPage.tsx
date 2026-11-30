import { useState, type FormEvent } from 'react';
import { type ModuloAtivo } from '../types/herbario';

type AbaPlanta =
  | 'geral'
  | 'documentos'
  | 'fotos'
  | 'coletas'
  | 'relacionamentos'
  | 'historico';

interface DashboardPageProps {
  termoBusca?: string;
  onSelecionarModulo?: (modulo: ModuloAtivo) => void;
}

interface MensagemChat {
  id: string;
  autor: 'usuario' | 'assistente';
  texto: string;
  hora: string;
}

const KPIS = [
  {
    label: 'Plantas Registradas',
    valor: '12.458',
    icone: '🌿',
    tom: 'text-emerald-700 bg-emerald-50',
  },
  {
    label: 'Documentos Cadastrados',
    valor: '24.893',
    icone: '📄',
    tom: 'text-emerald-700 bg-emerald-50',
  },
  {
    label: 'Fotos e Imagens',
    valor: '18.732',
    icone: '🖼️',
    tom: 'text-teal-700 bg-teal-50',
  },
  {
    label: 'Acessos do BAG',
    valor: '6.215',
    icone: '🧬',
    tom: 'text-amber-700 bg-amber-50',
  },
  {
    label: 'Pesquisadores',
    valor: '147',
    icone: '👥',
    tom: 'text-green-800 bg-green-100',
  },
];

const FICHA_PLANTA = [
  { campo: 'Nome Científico', valor: 'Paspalum notatum Flüggé', italico: true },
  { campo: 'Nome Popular', valor: 'Grama-forquilha' },
  { campo: 'Família', valor: 'Poaceae' },
  { campo: 'Coleção', valor: 'BAG de Forrageiras' },
  { campo: 'Código de Acesso', valor: 'BRA-4587' },
  { campo: 'Pesquisadora Responsável', valor: 'Ana Cristina Mazzocato' },
  { campo: 'Data do Registro', valor: '15/08/2020' },
  { campo: 'Local de Coleta', valor: 'Bagé - RS' },
  { campo: 'Coordenadas', valor: '-31.3297, -54.1056' },
];

const ARQUIVOS_RELACIONADOS = [
  {
    nome: 'Ficha de Identificação.pdf',
    meta: '2,4 MB',
    badge: 'PDF',
    cor: 'bg-red-100 text-red-700',
  },
  {
    nome: 'Planilha de Caracterização.xlsx',
    meta: '156 KB',
    badge: 'XLSX',
    cor: 'bg-emerald-100 text-emerald-800',
  },
  {
    nome: 'Fotos da Coleta (18 imagens)',
    meta: '12,8 MB',
    badge: 'IMG',
    cor: 'bg-sky-100 text-sky-800',
  },
  {
    nome: 'Relatório Técnico.pdf',
    meta: '3,1 MB',
    badge: 'PDF',
    cor: 'bg-red-100 text-red-700',
  },
  {
    nome: 'Artigo Cientifico.docx',
    meta: '842 KB',
    badge: 'DOCX',
    cor: 'bg-blue-100 text-blue-800',
  },
];

export function DashboardPage({
  termoBusca = '',
  onSelecionarModulo,
}: DashboardPageProps) {
  const [abaAtiva, setAbaAtiva] = useState<AbaPlanta>('geral');
  const [perguntaIa, setPerguntaIa] = useState('');
  const [mensagensExtra, setMensagensExtra] = useState<MensagemChat[]>([]);
  const [ampliarImagem, setAmpliarImagem] = useState(false);

  function navegar(modulo: ModuloAtivo) {
    onSelecionarModulo?.(modulo);
  }

  function handleEnviarPergunta(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texto = perguntaIa.trim();
    if (!texto) return;

    const horaAtual = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setMensagensExtra((prev) => [
      ...prev,
      {
        id: `${Date.now()}-u`,
        autor: 'usuario',
        texto,
        hora: horaAtual,
      },
      {
        id: `${Date.now()}-a`,
        autor: 'assistente',
        texto: `Consulta registrada para "${texto}" no acervo de Paspalum notatum (BRA-4587). Abra o módulo Assistente IA para histórico completo.`,
        hora: horaAtual,
      },
    ]);
    setPerguntaIa('');
  }

  return (
    <div className="space-y-4">
      {termoBusca.trim() && (
        <div className="bh-panel px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="text-[var(--bh-text-secondary)]">
            Filtro ativo na busca:{' '}
            <strong className="text-[var(--bh-text-primary)]">
              {termoBusca}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => navegar('pesquisa')}
            className="text-[var(--bh-brand-accent)] font-semibold hover:underline cursor-pointer"
          >
            Abrir na Pesquisa Avançada →
          </button>
        </div>
      )}

      {/* 1. Linha de KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        {KPIS.map((item) => (
          <div key={item.label} className="bh-kpi-card">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 ${item.tom}`}
            >
              {item.icone}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--bh-text-muted)] truncate">
                {item.label}
              </p>
              <p className="text-xl font-bold text-[var(--bh-text-primary)] leading-tight mt-0.5 tabular-nums">
                {item.valor}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* 2. Grade Principal: Detalhes + Arquivos + Assistente IA */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8 space-y-4">
          <div className="bh-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--bh-border-subtle)]">
              <div className="flex items-center gap-2">
                <span className="text-[var(--bh-brand-accent)] text-base">
                  🌱
                </span>
                <h2 className="text-base font-bold text-[var(--bh-text-primary)]">
                  Detalhes da Planta
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => navegar('herbario')}
                  className="px-3 py-1.5 rounded-lg bg-[#1d7a50] hover:bg-[#16613f] text-white transition cursor-pointer"
                >
                  ✎ Editar
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-[#0b74b8] hover:bg-[#095d94] text-white transition cursor-pointer"
                >
                  🖨 Imprimir
                </button>
                <button
                  type="button"
                  onClick={() => navegar('planilhas')}
                  className="px-3 py-1.5 rounded-lg bg-[#1982c4] hover:bg-[#14699e] text-white transition cursor-pointer"
                >
                  ⬇ Baixar PDF
                </button>
                <button
                  type="button"
                  onClick={() => navegar('documentos')}
                  className="px-3 py-1.5 rounded-lg border border-[var(--bh-border-strong)] bg-[var(--bh-bg-surface)] hover:bg-[var(--bh-bg-hover)] text-[var(--bh-text-secondary)] transition cursor-pointer"
                >
                  Mais Opções ▾
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4">
                <div
                  className={`relative rounded-xl overflow-hidden border border-[var(--bh-border-subtle)] bg-emerald-950/5 transition-all ${
                    ampliarImagem ? 'aspect-square' : 'aspect-[4/3]'
                  }`}
                >
                  <div className="w-full h-full bg-gradient-to-br from-emerald-700 via-lime-700 to-emerald-900 flex flex-col items-center justify-center text-emerald-50 text-xs font-semibold px-3 text-center">
                    <span>Imagem do Espécime</span>
                    <span className="italic text-[11px] text-emerald-200 mt-1">
                      Paspalum notatum (BRA-4587)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAmpliarImagem((prev) => !prev)}
                    className="absolute bottom-2.5 left-2.5 bg-slate-900/85 hover:bg-slate-900 text-white text-[11px] font-medium px-2.5 py-1 rounded-md transition cursor-pointer"
                  >
                    {ampliarImagem ? '↙ Reduzir imagem' : '🔍 Ampliar imagem'}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 divide-y divide-slate-100 text-xs">
                {FICHA_PLANTA.map((linha) => (
                  <div
                    key={linha.campo}
                    className="py-1.5 flex items-baseline justify-between gap-2"
                  >
                    <span className="text-[var(--bh-text-muted)] font-medium shrink-0">
                      {linha.campo}:
                    </span>
                    <span
                      className={`font-semibold text-[var(--bh-text-primary)] text-right ${
                        linha.italico ? 'italic' : ''
                      }`}
                    >
                      {linha.valor}
                    </span>
                  </div>
                ))}
                <div className="py-1.5 flex items-center justify-between gap-2">
                  <span className="text-[var(--bh-text-muted)] font-medium">
                    Status:
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold text-[11px]">
                    Ativo
                  </span>
                </div>
              </div>

              <div className="lg:col-span-4 bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] rounded-xl p-3">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold text-[var(--bh-text-primary)] flex items-center gap-1.5">
                    <span className="text-[var(--bh-brand-accent)]">↻</span>
                    Arquivos Relacionados (12)
                  </h3>
                </div>

                <ul className="space-y-2">
                  {ARQUIVOS_RELACIONADOS.map((arq) => (
                    <li
                      key={arq.nome}
                      className="flex items-center justify-between gap-2 bg-[var(--bh-bg-surface)] border border-[var(--bh-border-subtle)] rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${arq.cor}`}
                        >
                          {arq.badge}
                        </span>
                        <div className="truncate">
                          <p className="font-semibold text-[var(--bh-text-primary)] truncate">
                            {arq.nome}
                          </p>
                          <p className="text-[10px] text-[var(--bh-text-muted)]">
                            {arq.meta}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navegar('documentos')}
                        title={`Baixar ${arq.nome}`}
                        aria-label={`Baixar ${arq.nome}`}
                        className="text-sky-700 hover:text-sky-900 font-bold px-1 cursor-pointer shrink-0"
                      >
                        ⬇
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* 3. Abas + Linha do Tempo / Mapa / Planilhas Oficiais */}
          <div className="bh-panel p-4">
            <div
              role="tablist"
              aria-label="Seções do espécime"
              className="flex flex-wrap gap-1 border-b border-[var(--bh-border-subtle)] mb-4"
            >
              {(
                [
                  ['geral', 'Informações Gerais'],
                  ['documentos', 'Documentos (12)'],
                  ['fotos', 'Fotos (18)'],
                  ['coletas', 'Coletas (3)'],
                  ['relacionamentos', 'Relacionamentos'],
                  ['historico', 'Histórico'],
                ] as [AbaPlanta, string][]
              ).map(([chave, rotulo]) => (
                <button
                  key={chave}
                  type="button"
                  role="tab"
                  aria-selected={abaAtiva === chave}
                  onClick={() => setAbaAtiva(chave)}
                  className={`bh-tab-btn ${
                    abaAtiva === chave ? 'bh-tab-btn-active' : ''
                  }`}
                >
                  {rotulo}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)] p-3">
                <h3 className="text-xs font-bold text-[var(--bh-text-primary)] mb-3">
                  Linha do Tempo
                </h3>
                <ol className="space-y-2.5 text-xs border-l-2 border-emerald-500 ml-1.5 pl-3">
                  <li>
                    <p className="font-semibold text-[var(--bh-text-primary)]">
                      15/08/2020 - 14:30
                    </p>
                    <p className="text-[var(--bh-text-muted)]">
                      Registro da planta no BAG
                    </p>
                  </li>
                  <li>
                    <p className="font-semibold text-[var(--bh-text-primary)]">
                      16/08/2020 - 09:20
                    </p>
                    <p className="text-[var(--bh-text-muted)]">
                      Inclusão de fotos e documentos
                    </p>
                  </li>
                  <li>
                    <p className="font-semibold text-[var(--bh-text-primary)]">
                      18/08/2020 - 11:15
                    </p>
                    <p className="text-[var(--bh-text-muted)]">
                      Atualização da identificação
                    </p>
                  </li>
                  <li>
                    <p className="font-semibold text-[var(--bh-text-primary)]">
                      20/08/2020 - 16:45
                    </p>
                    <p className="text-[var(--bh-text-muted)]">
                      Vinculação com o Herbário
                    </p>
                  </li>
                </ol>
              </div>

              <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)] p-3 flex flex-col justify-between">
                <h3 className="text-xs font-bold text-[var(--bh-text-primary)] mb-2">
                  Mapa de Coleta
                </h3>
                <div className="relative flex-1 min-h-36 rounded-lg overflow-hidden bg-gradient-to-br from-emerald-900 via-green-800 to-lime-900 flex items-center justify-center">
                  <span className="w-4 h-4 rounded-full bg-emerald-400 ring-4 ring-emerald-400/35" />
                  <button
                    type="button"
                    onClick={() => navegar('pesquisa')}
                    className="absolute bottom-2 right-2 bg-[var(--bh-bg-surface)]/95 hover:bg-[var(--bh-bg-surface)] text-[var(--bh-text-primary)] text-[11px] font-semibold px-2.5 py-1 rounded shadow transition cursor-pointer"
                  >
                    Ver mapa completo
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)] p-3 space-y-2">
                <h3 className="text-xs font-bold text-[var(--bh-text-primary)] mb-2">
                  Planilhas Oficiais
                </h3>
                {[
                  'Ficha de Registro do BAG',
                  'Ficha de Coleta do Herbário',
                  'Planilha de Caracterização',
                ].map((titulo) => (
                  <div
                    key={titulo}
                    className="flex items-center justify-between gap-2 bg-[var(--bh-bg-surface)] border border-[var(--bh-border-subtle)] rounded-lg px-2.5 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--bh-text-primary)] truncate">
                        {titulo}
                      </p>
                      <p className="text-[10px] text-[var(--bh-text-muted)]">
                        Modelo oficial • Atualizado em 2024
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navegar('planilhas')}
                      className="shrink-0 bg-[#1d7a50] hover:bg-[#16613f] text-white text-[11px] font-semibold px-2.5 py-1 rounded transition cursor-pointer"
                    >
                      ⬇ Baixar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Direita: Assistente de Pesquisa - IA */}
        <aside className="xl:col-span-4 bh-panel p-4 flex flex-col justify-between min-h-[34rem]">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--bh-border-subtle)]">
              <div className="flex items-center gap-2">
                <span className="text-lg">🤖</span>
                <h2 className="text-sm font-bold text-[var(--bh-text-primary)]">
                  Assistente de Pesquisa - IA
                </h2>
              </div>
              <span className="text-xs font-semibold text-[var(--bh-brand-accent)] flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Online
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="ml-auto max-w-[88%] rounded-xl bg-emerald-50 border border-emerald-200/80 p-3 text-[var(--bh-text-primary)]">
                <p>
                  Oi, poderia me enviar os documentos do herbário da espécie{' '}
                  <span className="italic font-semibold">Paspalum notatum</span>,
                  incluindo a planilha para impressão?
                </p>
                <p className="text-[10px] text-[var(--bh-text-muted)] text-right mt-1">
                  16:35 ✓✓
                </p>
              </div>

              <div className="mr-auto max-w-[92%] rounded-xl bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] p-3 text-[var(--bh-text-primary)] space-y-2">
                <p>
                  Claro! Aqui estão os documentos encontrados para{' '}
                  <span className="italic font-semibold">Paspalum notatum</span>:
                </p>
                <ul className="space-y-1 text-[var(--bh-text-secondary)] font-medium">
                  <li>✓ Ficha de identificação (PDF)</li>
                  <li>✓ Planilha de caracterização (Excel)</li>
                  <li>✓ Fotos da coleta (18 imagens)</li>
                  <li>✓ Registro de coleta (PDF)</li>
                </ul>
                <p className="text-[var(--bh-text-secondary)]">
                  Deseja baixar todos em um único pacote ou escolher
                  individualmente?
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navegar('documentos')}
                    className="px-3 py-1.5 rounded-lg bg-[#1d7a50] hover:bg-[#16613f] text-white font-semibold text-xs transition cursor-pointer"
                  >
                    ⬇ Baixar tudo
                  </button>
                  <button
                    type="button"
                    onClick={() => navegar('documentos')}
                    className="px-3 py-1.5 rounded-lg bg-[var(--bh-bg-surface)] border border-[var(--bh-border-strong)] hover:bg-[var(--bh-bg-hover)] text-[var(--bh-text-secondary)] font-semibold text-xs transition cursor-pointer"
                  >
                    Escolher arquivos
                  </button>
                </div>
              </div>

              {mensagensExtra.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.autor === 'usuario'
                      ? 'ml-auto max-w-[88%] rounded-xl bg-emerald-50 border border-emerald-200/80 p-3 text-[var(--bh-text-primary)]'
                      : 'mr-auto max-w-[92%] rounded-xl bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] p-3 text-[var(--bh-text-primary)]'
                  }
                >
                  <p>{msg.texto}</p>
                  <p className="text-[10px] text-[var(--bh-text-muted)] text-right mt-1">
                    {msg.hora}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleEnviarPergunta}
            className="mt-4 pt-3 border-t border-[var(--bh-border-subtle)] flex gap-2"
          >
            <input
              type="text"
              value={perguntaIa}
              onChange={(e) => setPerguntaIa(e.target.value)}
              placeholder="Digite sua pergunta..."
              className="bh-input py-2 text-xs"
            />
            <button
              type="submit"
              className="px-3.5 rounded-[0.625rem] bg-[#1d7a50] hover:bg-[#16613f] text-white text-xs font-semibold transition cursor-pointer shrink-0"
              title="Enviar"
              aria-label="Enviar pergunta"
            >
              ➤
            </button>
          </form>
        </aside>
      </section>

      {/* 4. Faixa Inferior: Outros Recursos + Requisitos do Sistema + Notificações */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-7 bh-panel p-4">
          <h3 className="text-xs font-bold text-[var(--bh-text-primary)] mb-3">
            Outros Recursos
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-white">
            <button
              type="button"
              onClick={() => navegar('pesquisa')}
              className="rounded-xl bg-[#198754] hover:bg-[#157347] p-3.5 text-left transition cursor-pointer"
            >
              <p className="text-sm font-bold">🔍 Pesquisa Avançada</p>
              <p className="text-[11px] text-emerald-100 mt-1">
                Filtros por espécie, data, pesquisador e local
              </p>
            </button>

            <button
              type="button"
              onClick={() => navegar('relatorios')}
              className="rounded-xl bg-[#0d6efd] hover:bg-[#0b5ed7] p-3.5 text-left transition cursor-pointer"
            >
              <p className="text-sm font-bold">📊 Relatórios</p>
              <p className="text-[11px] text-blue-100 mt-1">
                Relatórios personalizados e exportação de dados
              </p>
            </button>

            <button
              type="button"
              onClick={() => navegar('documentos')}
              className="rounded-xl bg-[#6f42c1] hover:bg-[#59359a] p-3.5 text-left transition cursor-pointer"
            >
              <p className="text-sm font-bold">☁ Acervo Digital</p>
              <p className="text-[11px] text-purple-100 mt-1">
                Acesse todos os documentos e imagens
              </p>
            </button>

            <button
              type="button"
              onClick={() => navegar('configuracoes')}
              className="rounded-xl bg-[#fd7e14] hover:bg-[#e36d0d] p-3.5 text-left transition cursor-pointer"
            >
              <p className="text-sm font-bold">⚙ Configurações</p>
              <p className="text-[11px] text-orange-100 mt-1">
                Personalize sua experiência
              </p>
            </button>
          </div>
        </div>

        <div className="xl:col-span-2 bh-panel p-4 text-xs space-y-2">
          <h3 className="font-bold text-[var(--bh-text-primary)]">
            ⚙ Requisitos do Sistema
          </h3>
          <p className="text-[var(--bh-text-secondary)]">✓ Sistema atualizado</p>
          <p className="text-[var(--bh-text-secondary)]">
            ✓ Backup automático ativo
          </p>
          <p className="text-[var(--bh-text-muted)] text-[11px]">
            Última verificação: 14/05/2025
          </p>
        </div>

        <div className="xl:col-span-3 bh-panel p-4 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[var(--bh-text-primary)]">
              Notificações
            </h3>
            <span className="w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
              3
            </span>
          </div>
          <p className="text-[var(--bh-text-secondary)]">
            ✓ Novos documentos no BAG
          </p>
          <p className="text-[var(--bh-text-secondary)]">
            ✓ Atualização de planilhas
          </p>
          <p className="text-[var(--bh-text-secondary)]">
            ✓ Solicitação de acesso
          </p>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;