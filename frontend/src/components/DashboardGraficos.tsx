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
    <div className="bh-panel p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--bh-border-subtle)]">
        <div className="flex items-center gap-2">
          <span className="text-base" aria-hidden="true">
            📊
          </span>
          <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
            Análises Genéticas
          </h3>
        </div>
        {onVerMais && (
          <button
            type="button"
            onClick={onVerMais}
            className="text-xs font-semibold text-[var(--bh-brand-accent)] hover:underline cursor-pointer"
          >
            Ver mais →
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Gráfico de Linha: Variabilidade Genética */}
        <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)] p-3">
          <p className="text-xs font-bold text-[var(--bh-text-primary)] mb-2">
            Variabilidade Genética
          </p>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={variabilidade}>
                <XAxis
                  dataKey="periodo"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="indice"
                  name="Índice"
                  stroke="#187049"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#187049' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico de Rosca: Distribuição de Marcadores */}
        <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)] p-3">
          <p className="text-xs font-bold text-[var(--bh-text-primary)] mb-2">
            Distribuição de Marcadores
          </p>
          <div className="flex items-center gap-3">
            <div className="relative h-40 w-40 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={marcadores}
                    dataKey="valor"
                    nameKey="nome"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={62}
                    paddingAngle={2}
                  >
                    {marcadores.map((entry) => (
                      <Cell key={entry.nome} fill={entry.cor} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: unknown) => `${value}%`}
                    contentStyle={{
                      fontSize: '12px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-extrabold text-[var(--bh-text-primary)] tabular-nums">
                  {totalPercentual}%
                </span>
              </div>
            </div>

            <ul className="space-y-2 text-xs flex-1 min-w-0">
              {marcadores.map((item) => (
                <li
                  key={item.nome}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 font-semibold text-[var(--bh-text-secondary)] truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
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