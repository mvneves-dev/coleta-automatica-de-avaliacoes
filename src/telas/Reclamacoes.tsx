import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Botao, Vazio } from "../components/Ui";
import { cAtendimentos } from "../lib/colecoes";
import type { Dados } from "../lib/useDados";
import { brData, foneBonito, linkWhats, preencher } from "../lib/util";

export default function Reclamacoes({ d }: { d: Dados }) {
  const [aba, setAba] = useState<"abertas" | "resolvidas">("abertas");
  const [salvando, setSalvando] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const todas = d.atendimentos.filter((a) => a.reclamacao);
  const lista = todas.filter((a) => (aba === "abertas" ? !a.resolvida : a.resolvida));

  async function alternar(id: string, resolvida: boolean) {
    if (salvando) return;
    setSalvando(id); setErro("");
    try {
      await cAtendimentos.atualizar(id, { resolvida });
      await d.recarregar();
    } catch { setErro("Não foi possível atualizar a reclamação. Tente novamente."); }
    finally { setSalvando(null); }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-stone-900">Reclamações</h1>
      <p className="text-sm text-stone-600">
        Quando um cliente reclama, ela aparece aqui para você resolver antes que vire uma avaliação ruim. Registre a reclamação em Atendimentos, no botão Como foi.
      </p>
      <div className="grid grid-cols-2 gap-2 lg:max-w-md">
        {(["abertas", "resolvidas"] as const).map((x) => (
          <button
            key={x}
            onClick={() => setAba(x)}
            className={`min-h-[44px] rounded-xl border text-sm font-medium ${aba === x ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 bg-white"}`}
          >
            {x === "abertas" ? "Abertas" : "Resolvidas"} ({todas.filter((a) => (x === "abertas" ? !a.resolvida : a.resolvida)).length})
          </button>
        ))}
      </div>

      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      {lista.length === 0 ? (
        <Vazio
          titulo={aba === "abertas" ? "Nenhuma reclamação aberta" : "Nada resolvido ainda"}
          texto={aba === "abertas" ? "Bom sinal. Quando alguém reclamar, aparece aqui." : "As que você marcar como resolvidas ficam aqui."}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {lista.map((a) => {
            const c = d.cliente(a.cliente_id);
            if (!c) return null;
            const msg = preencher(d.txt.resolucao, { nome: c.nome.split(" ")[0], empresa: d.cfg.empresa });
            return (
              <div key={a.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-stone-900">{c.nome}</p>
                    <p className="text-sm text-stone-500">{foneBonito(c.telefone)}</p>
                  </div>
                  {a.nota && <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800">Nota {a.nota}</span>}
                </div>
                <p className="mt-2 text-sm text-stone-800">{a.comentario || "Sem comentário registrado."}</p>
                <p className="mt-1 text-xs text-stone-500">{a.servico} em {brData(a.data_hora)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={linkWhats(c.telefone, msg)} target="_blank" rel="noreferrer">
                    <Botao variante="sec"><MessageCircle size={18} /> Chamar para resolver</Botao>
                  </a>
                  <Botao disabled={!!salvando} onClick={() => alternar(a.id, !a.resolvida)} variante={a.resolvida ? "sec" : "principal"}>
                    {a.resolvida ? "Reabrir" : "Marcar como resolvida"}
                  </Botao>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
