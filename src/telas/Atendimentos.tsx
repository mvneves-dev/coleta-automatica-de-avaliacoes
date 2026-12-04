import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { isSameDay } from "date-fns";
import CartaoAtendimento from "../components/CartaoAtendimento";
import TabelaAtendimentos from "../components/TabelaAtendimentos";
import { Aviso, Botao, Confirmar, Vazio, entrada } from "../components/Ui";
import { cAtendimentos } from "../lib/colecoes";
import type { Atendimento, Status } from "../lib/tipos";
import type { Dados } from "../lib/useDados";
import { dentroDaJanela } from "../lib/util";
import FormAtendimento from "./FormAtendimento";
import Retorno from "./Retorno";

const FILTROS: { id: Status | "todos"; rotulo: string }[] = [
  { id: "agendado", rotulo: "A enviar" },
  { id: "enviado", rotulo: "Enviados" },
  { id: "respondeu", rotulo: "Responderam" },
  { id: "falhou", rotulo: "Falharam" },
  { id: "todos", rotulo: "Todos" },
];

export default function Atendimentos({ d }: { d: Dados }) {
  const [filtro, setFiltro] = useState<Status | "todos">("agendado");
  const [busca, setBusca] = useState("");
  const [novo, setNovo] = useState(false);
  const [retorno, setRetorno] = useState<Atendimento | null>(null);
  const [apagar, setApagar] = useState<Atendimento | null>(null);

  const hoje = new Date();
  const enviadosHoje = d.atendimentos.filter(
    (a) => a.status !== "agendado" && a.status !== "falhou" && isSameDay(new Date(a.atualizado_em), hoje),
  ).length;
  const teto = Number(d.cfg.teto_diario) || 0;

  const lista = d.atendimentos
    .filter((a) => filtro === "todos" || a.status === filtro)
    .filter((a) => {
      const c = d.cliente(a.cliente_id);
      const q = busca.toLowerCase();
      return !q || `${c?.nome} ${a.servico} ${c?.telefone}`.toLowerCase().includes(q);
    });

  async function confirmarApagar() {
    if (!apagar) return;
    await cAtendimentos.remover(apagar.id);
    setApagar(null);
    await d.recarregar();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-stone-900">Atendimentos</h1>
        <Botao onClick={() => setNovo(true)}><Plus size={18} /> Novo</Botao>
      </div>

      {!dentroDaJanela(d.cfg) && (
        <Aviso>Agora está fora do horário combinado ({d.cfg.hora_inicio} às {d.cfg.hora_fim}). Prefira enviar dentro dele.</Aviso>
      )}
      {teto > 0 && enviadosHoje >= teto && (
        <Aviso tom="red">Você já chegou ao teto de {teto} pedidos hoje. Envie o resto amanhã.</Aviso>
      )}

      <div className="lg:flex lg:items-center lg:gap-4">
        <div className="relative lg:w-96">
          <Search size={18} className="absolute left-3 top-3.5 text-stone-400" />
          <input className={`${entrada} pl-10`} placeholder="Buscar por nome, serviço ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>

        <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:mt-0 lg:px-0 lg:pb-0">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFiltro(f.id)}
              className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium ${filtro === f.id ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 bg-white text-stone-700"}`}
            >
              {f.rotulo}
            </button>
          ))}
        </div>
      </div>

      {lista.length === 0 ? (
        <Vazio
          titulo="Nada por aqui"
          texto={d.atendimentos.length === 0 ? "Cadastre o primeiro atendimento para preparar o pedido de avaliação." : "Nenhum atendimento nesse filtro."}
        />
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2 lg:hidden">
            {lista.map((a) => (
              <CartaoAtendimento key={a.id} a={a} d={d} onRetorno={setRetorno} onApagar={setApagar} />
            ))}
          </div>
          <div className="hidden lg:block">
            <TabelaAtendimentos lista={lista} d={d} onRetorno={setRetorno} onApagar={setApagar} />
          </div>
        </>
      )}

      {novo && <FormAtendimento d={d} onFechar={() => setNovo(false)} />}
      {retorno && <Retorno d={d} a={retorno} onFechar={() => setRetorno(null)} />}
      {apagar && (
        <Confirmar texto="Este atendimento será apagado de vez." onSim={confirmarApagar} onNao={() => setApagar(null)} />
      )}
    </div>
  );
}
