import {
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface DashboardGraficosProps {
  variabilidade: { periodo: string; indice: number }[];
  marcadores: { nome: string; valor: number; cor: string }[];
  onVerMais?: () => void;
}

export function DashboardGraficos({
  variabilidade,
  marcadores,
  onVerMais,
}: DashboardGraficosProps) {
  const totalPercentual = marcadores.reduce((acc, item) => acc + item.valor, 0);

  return (
    <div className="bh-panel space-y-3.5">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--bh-border-subtle)] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="bh-kpi-icon !h-8 !w-8 !text-sm" aria-hidden="true">
            📊
          </span>
          <div>
            <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
              Análises Genéticas
            </h3>
            <p className="text-[11px] text-[var(--bh-text-muted)]">
              Evolução do índice de variabilidade e composição dos marcadores
            </p>
          </div>
        </div>

        {onVerMais && (
          <button
            type="button"
            onClick={onVerMais}
            className="bh-btn bh-btn-secondary bh-btn-sm"
          >
            Ver mais →
          </button>
        )}
      </div>

      <div className="bh-charts-grid items-center">
        {/* Gráfico de Linha: Variabilidade Genética */}
        <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-surface)] p-3.5 shadow-[var(--bh-shadow-xs)]">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-xs font-bold text-[var(--bh-text-primary)]">
              Variabilidade Genética
            </p>
            <span className="bh-badge bh-badge-green">Série temporal</span>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={variabilidade}>
                <XAxis
                  dataKey="periodo"
                  tick={{ fontSize: 11, fill: '#61756a' }}
                  axisLine={{ stroke: 'rgba(16, 32, 24, 0.14)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#61756a' }}
                  axisLine={false}
                  tickLine={false}
                  width={30}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '10px',
                    border: '1px solid rgba(16, 32, 24, 0.12)',
                    backgroundColor: '#ffffff',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="indice"
                  name="Índice"
                  stroke="#136f47"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#136f47', strokeWidth: 0 }}
                  activeDot={{ r: 5.5, fill: '#0b4f33' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico de Rosca: Distribuição de Marcadores */}
        <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-surface)] p-3.5 shadow-[var(--bh-shadow-xs)]">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-xs font-bold text-[var(--bh-text-primary)]">
              Distribuição de Marcadores
            </p>
            <span className="bh-badge bh-badge-amber">Genótipo</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={marcadores}
                    dataKey="valor"
                    nameKey="nome"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={66}
                    paddingAngle={2.5}
                  >
                    {marcadores.map((entry) => (
                      <Cell key={entry.nome} fill={entry.cor} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: unknown) => `${value}%`}
                    contentStyle={{
                      fontSize: '12px',
                      borderRadius: '10px',
                      border: '1px solid rgba(16, 32, 24, 0.12)',
                      backgroundColor: '#ffffff',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-sm font-extrabold text-[var(--bh-text-primary)] tabular-nums">
                  {totalPercentual}%
                </span>
                <span className="text-[10px] font-medium text-[var(--bh-text-muted)]">
                  total
                </span>
              </div>
            </div>

            <ul className="min-w-0 flex-1 space-y-2.5 text-xs">
              {marcadores.map((item) => (
                <li
                  key={item.nome}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)] px-2.5 py-1.5"
                >
                  <span className="flex min-w-0 items-center gap-2 font-semibold text-[var(--bh-text-secondary)]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.cor }}
                    />
                    <span className="truncate">{item.nome}</span>
                  </span>
                  <span className="font-bold text-[var(--bh-text-primary)] tabular-nums">
                    {item.valor}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}