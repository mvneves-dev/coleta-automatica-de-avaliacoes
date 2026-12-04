import { ReactNode } from "react";
import { X } from "lucide-react";

type BotaoProps = {
  children: ReactNode;
  onClick?: () => void;
  variante?: "principal" | "sec" | "perigo" | "link";
  disabled?: boolean;
  tipo?: "button" | "submit";
  className?: string;
};

export function Botao({ children, onClick, variante = "principal", disabled, tipo = "button", className = "" }: BotaoProps) {
  const estilos = {
    principal: "bg-emerald-700 text-white hover:bg-emerald-800",
    sec: "bg-white text-stone-800 border border-stone-300 hover:bg-stone-50",
    perigo: "bg-white text-red-700 border border-red-200 hover:bg-red-50",
    link: "text-stone-600 underline",
  }[variante];
  return (
    <button
      type={tipo}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${estilos} ${className}`}
    >
      {children}
    </button>
  );
}

export function Campo({ rotulo, children, dica }: { rotulo: string; children: ReactNode; dica?: string }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-stone-700">{rotulo}</span>
      {children}
      {dica && <span className="block text-xs text-stone-500">{dica}</span>}
    </label>
  );
}

export const entrada =
  "min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

export function Selo({ cor, children }: { cor: string; children: ReactNode }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${cor}`}>{children}</span>;
}

export function Vazio({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
      <p className="font-semibold text-stone-800">{titulo}</p>
      <p className="mt-1 text-sm text-stone-500">{texto}</p>
    </div>
  );
}

export function Aviso({ tom = "amber", children }: { tom?: "amber" | "red" | "emerald"; children: ReactNode }) {
  const c = {
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    red: "border-red-200 bg-red-50 text-red-800",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-900",
  }[tom];
  return <div className={`rounded-xl border p-3 text-sm ${c}`}>{children}</div>;
}

export function Modal({ titulo, onFechar, children }: { titulo: string; onFechar: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-stone-50 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-stone-900">{titulo}</h2>
          <button onClick={onFechar} aria-label="Fechar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-stone-200">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Confirmar({ texto, onSim, onNao }: { texto: string; onSim: () => void; onNao: () => void }) {
  return (
    <Modal titulo="Tem certeza?" onFechar={onNao}>
      <p className="mb-4 text-sm text-stone-600">{texto}</p>
      <div className="flex gap-2">
        <Botao variante="sec" onClick={onNao} className="flex-1">Cancelar</Botao>
        <Botao variante="perigo" onClick={onSim} className="flex-1">Apagar</Botao>
      </div>
    </Modal>
  );
}
