import { useState } from "react";
import { AlertTriangle, LayoutDashboard, ListChecks, Settings, Star } from "lucide-react";
import { Botao } from "./components/Ui";
import { useDados } from "./lib/useDados";
import Ajustes from "./telas/Ajustes";
import Atendimentos from "./telas/Atendimentos";
import Painel from "./telas/Painel";
import Reclamacoes from "./telas/Reclamacoes";

const ABAS = [
  { id: "painel", rotulo: "Painel", Icone: LayoutDashboard },
  { id: "atendimentos", rotulo: "Atendimentos", Icone: ListChecks },
  { id: "reclamacoes", rotulo: "Reclamações", Icone: AlertTriangle },
  { id: "ajustes", rotulo: "Ajustes", Icone: Settings },
];

export default function App() {
  const d = useDados();
  const [aba, setAba] = useState("painel");

  const abertas = d.atendimentos.filter((a) => a.reclamacao && !a.resolvida).length;

  return (
    <div className="min-h-screen bg-stone-100 pb-[calc(6rem+env(safe-area-inset-bottom))] text-stone-900 lg:pb-0">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-stone-200 bg-white lg:flex">
        <div className="flex items-center gap-2 border-b border-stone-200 px-5 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-stone-900">
            <Star size={20} fill="currentColor" />
          </span>
          <span className="font-semibold">Pós-atendimento</span>
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {ABAS.map(({ id, rotulo, Icone }) => (
            <button
              key={id}
              onClick={() => setAba(id)}
              className={`flex min-h-[44px] items-center gap-3 rounded-xl px-4 text-sm font-medium ${aba === id ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100"}`}
            >
              <Icone size={20} />
              <span className="flex-1 text-left">{rotulo}</span>
              {id === "reclamacoes" && abertas > 0 && (
                <span className="rounded-full bg-red-600 px-2 text-xs text-white">{abertas}</span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="border-b border-stone-200 bg-white lg:hidden">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-stone-900">
                <Star size={20} fill="currentColor" />
              </span>
              <span className="font-semibold">Pós-atendimento</span>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-4 py-5 lg:max-w-7xl lg:px-8 lg:py-8">
          {d.carregando ? (
            <p className="py-16 text-center text-sm text-stone-500">Carregando seus dados...</p>
          ) : d.erro ? (
            <div className="space-y-3 py-16 text-center">
              <p className="text-sm text-red-700">{d.erro}</p>
              <Botao onClick={d.recarregar}>Tentar de novo</Botao>
            </div>
          ) : (
            <>
              {aba === "painel" && <Painel d={d} ir={setAba} />}
              {aba === "atendimentos" && <Atendimentos d={d} />}
              {aba === "reclamacoes" && <Reclamacoes d={d} />}
              {aba === "ajustes" && <Ajustes d={d} />}
            </>
          )}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 pb-[env(safe-area-inset-bottom)] z-40 grid grid-cols-4 border-t border-stone-200 bg-white lg:hidden">
        {ABAS.map(({ id, rotulo, Icone }) => (
          <button
            key={id}
            onClick={() => setAba(id)}
            className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${aba === id ? "text-emerald-700" : "text-stone-500"}`}
          >
            <Icone size={20} />
            {rotulo}
            {id === "reclamacoes" && abertas > 0 && (
              <span className="absolute right-4 top-1.5 rounded-full bg-red-600 px-1.5 text-[10px] text-white">{abertas}</span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
