interface CardIndicadorProps {
  titulo: string;
  valor: number | string;
  subtitulo?: string;
  badge?: string;
  destaque?: 'verde' | 'azul' | 'ambar' | 'roxo';
  onClick?: () => void;
}

const ESTILOS_DESTAQUE = {
  verde: 'border-l-4 border-l-[#1d7a50]',
  azul: 'border-l-4 border-l-sky-600',
  ambar: 'border-l-4 border-l-amber-500',
  roxo: 'border-l-4 border-l-indigo-600',
};

export function CardIndicador({
  titulo,
  valor,
  subtitulo,
  badge,
  destaque = 'verde',
  onClick,
}: CardIndicadorProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:shadow-md hover:border-emerald-500 transition cursor-pointer flex items-start justify-between gap-3 ${ESTILOS_DESTAQUE[destaque]}`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {titulo}
          </p>
          {badge && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {badge}
            </span>
          )}
        </div>

        <p className="text-2xl font-extrabold text-slate-800 mt-1">
          {valor}
        </p>

        {subtitulo && (
          <p className="text-[11px] text-slate-400 mt-0.5 truncate">
            {subtitulo}
          </p>
        )}
      </div>

      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg shrink-0">
        Abrir →
      </span>
    </button>
  );
}

export default CardIndicador;