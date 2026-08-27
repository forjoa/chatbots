import type { DemoConfig } from "@/data/types";

type ContextPanelProps = {
  demo: DemoConfig;
};

export function ContextPanel({ demo }: ContextPanelProps) {
  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Datos con los que trabaja la IA
        </h2>
        <p className="text-sm text-slate-500">
          Esta es la información mock que alimenta las respuestas del asistente.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {demo.contextCards.map((card) => (
          <div key={card.title} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
              <span aria-hidden>{card.icon}</span>
              {card.title}
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-600">
              {card.rows.map((row) => (
                <li key={row.label} className="flex items-start justify-between gap-3">
                  <span>{row.label}</span>
                  <span className="text-right font-medium text-slate-800">{row.value}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
