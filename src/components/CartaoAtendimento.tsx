import { MessageCircle, Trash2 } from "lucide-react";
import { Botao, Selo } from "./Ui";
import { cAtendimentos, cClientes } from "../lib/colecoes";
import type { Atendimento } from "../lib/tipos";
import type { Dados } from "../lib/useDados";
import { STATUS, brData, foneBonito } from "../lib/util";
import { useEnvio } from "../lib/useEnvio";

type Props = {
  a: Atendimento;
  d: Dados;
  onRetorno: (a: Atendimento) => void;
  onApagar: (a: Atendimento) => void;
};

export default function CartaoAtendimento({ a, d, onRetorno, onApagar }: Props) {
  const envio = useEnvio(d);
  const c = d.cliente(a.cliente_id);
  if (!c) return null;
  const semLink = !d.cfg.link_google;
  const st = STATUS[a.status];
  const vencido = a.status === "agendado" && new Date(a.enviar_em) <= new Date();

  async function marcarFalha() {
    await cAtendimentos.atualizar(a.id, { status: "falhou" });
    await d.recarregar();
  }

  async function alternarSaiu() {
    if (!c) return;
    await cClientes.atualizar(c.id, { saiu: !c.saiu });
    await d.recarregar();
  }

  return (
    <div className={`rounded-2xl border bg-white p-4 ${vencido && !c.saiu ? "border-amber-400" : "border-stone-200"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-stone-900">{c.nome}</p>
          <p className="text-sm text-stone-500">{foneBonito(c.telefone)}</p>
        </div>
        <Selo cor={st.cor}>{st.rotulo}</Selo>
      </div>
      <p className="mt-2 text-sm text-stone-700">
        {a.servico}{a.profissional ? ` com ${a.profissional}` : ""}
      </p>
      <p className="text-xs text-stone-500">
        Atendido em {brData(a.data_hora)}. Pedido previsto para {brData(a.enviar_em)}.
      </p>
      {a.nota && <p className="mt-1 text-xs text-stone-500">Nota registrada: {a.nota}</p>}
      {c.saiu && <p className="mt-2 text-sm text-red-700">Este cliente pediu para não receber mensagens.</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        {!c.saiu && a.status !== "respondeu" && (
          <Botao onClick={() => envio.abrir(a)} disabled={semLink || envio.ocupado} variante={a.status === "agendado" ? "principal" : "sec"}>
            <MessageCircle size={18} />
            {a.status === "agendado" ? "Pedir avaliação" : "Enviar de novo"}
          </Botao>
        )}
        <Botao variante="sec" onClick={() => onRetorno(a)}>Como foi</Botao>
        <Botao variante="perigo" onClick={() => onApagar(a)}><Trash2 size={16} /></Botao>
      </div>
      {envio.confirmando === a.id && <div className="mt-3 space-y-2 border-t border-stone-200 pt-3"><p className="text-xs text-stone-600">Depois de enviar no WhatsApp, confirme aqui.</p>{envio.erro && <p role="alert" className="text-sm text-stone-700">{envio.erro}</p>}<Botao variante="sec" disabled={envio.ocupado || c.saiu} onClick={() => envio.confirmar(a)}>Confirmar pedido enviado</Botao></div>}
      {semLink && !c.saiu && <p className="mt-2 text-xs text-amber-800">Cole o link do Google em Ajustes para liberar o envio.</p>}
      <div className="mt-2 flex gap-4">
        {a.status !== "falhou" && <Botao variante="link" onClick={marcarFalha} className="!min-h-[44px] !px-0 text-xs">O número não funcionou</Botao>}
        <Botao variante="link" onClick={alternarSaiu} className="!min-h-[44px] !px-0 text-xs">
          {c.saiu ? "Voltar a receber" : "Pediu para sair"}
        </Botao>
      </div>
    </div>
  );
}
