import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Aviso, Botao, Campo, Modal, entrada } from "../components/Ui";
import { cAtendimentos } from "../lib/colecoes";
import type { Atendimento } from "../lib/tipos";
import type { Dados } from "../lib/useDados";
import { linkWhats, preencher } from "../lib/util";

export default function Retorno({ d, a, onFechar }: { d: Dados; a: Atendimento; onFechar: () => void }) {
  const c = d.cliente(a.cliente_id);
  const [nota, setNota] = useState<number | undefined>(a.nota);
  const [coment, setComent] = useState(a.comentario ?? "");
  const [recl, setRecl] = useState(a.reclamacao);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  function escolher(n: number) {
    setNota(n);
    if (n <= 2) setRecl(true);
  }

  async function salvar() {
    setSalvando(true);
    try {
      await cAtendimentos.atualizar(a.id, {
        nota,
        comentario: coment.trim(),
        reclamacao: recl,
        status: "respondeu",
      });
      await d.recarregar();
      onFechar();
    } catch {
      setErro("Não foi possível salvar.");
      setSalvando(false);
    }
  }

  const msg = preencher(d.txt.como_foi, { nome: c?.nome.split(" ")[0] ?? "", empresa: d.cfg.empresa });

  return (
    <Modal titulo={`Como foi: ${c?.nome ?? ""}`} onFechar={onFechar}>
      <div className="space-y-3">
        <Aviso>
          Isto é só um controle interno para você resolver problemas. O pedido de avaliação no Google já vai igual para todos os clientes, não importa a nota.
        </Aviso>
        {c && (
          <a href={linkWhats(c.telefone, msg)} target="_blank" rel="noreferrer">
            <Botao variante="sec" className="w-full"><MessageCircle size={18} /> Perguntar como foi no WhatsApp</Botao>
          </a>
        )}
        <Campo rotulo="Nota que o cliente deu (opcional)">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => escolher(n)}
                className={`h-11 flex-1 rounded-xl border text-sm font-semibold ${nota === n ? "border-emerald-700 bg-emerald-700 text-white" : "border-stone-300 bg-white"}`}
              >
                {n}
              </button>
            ))}
          </div>
        </Campo>
        <Campo rotulo="O que o cliente disse">
          <textarea className={`${entrada} min-h-[90px] py-2`} value={coment} onChange={(e) => setComent(e.target.value)} />
        </Campo>
        <label className="flex min-h-[44px] items-center gap-3 text-sm text-stone-800">
          <input type="checkbox" className="h-5 w-5" checked={recl} onChange={(e) => setRecl(e.target.checked)} />
          É uma reclamação para eu resolver
        </label>
        {erro && <p className="text-sm text-red-700">{erro}</p>}
        <Botao onClick={salvar} disabled={salvando} className="w-full">{salvando ? "Salvando..." : "Salvar"}</Botao>
      </div>
    </Modal>
  );
}
