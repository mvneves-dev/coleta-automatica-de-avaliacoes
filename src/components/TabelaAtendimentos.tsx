import { MessageCircle, Trash2 } from "lucide-react";
import { Botao, Selo } from "./Ui";
import { cAtendimentos, cClientes } from "../lib/colecoes";
import type { Atendimento } from "../lib/tipos";
import type { Dados } from "../lib/useDados";
import { STATUS, brData, foneBonito } from "../lib/util";
import { useEnvio } from "../lib/useEnvio";

type Props = {
  lista: Atendimento[];
  d: Dados;
  onRetorno: (a: Atendimento) => void;
  onApagar: (a: Atendimento) => void;
};

export default function TabelaAtendimentos({ lista, d, onRetorno, onApagar }: Props) {
  const envio = useEnvio(d);
  const semLink = !d.cfg.link_google;

  async function marcarFalha(a: Atendimento) {
    await cAtendimentos.atualizar(a.id, { status: "falhou" });
    await d.recarregar();
  }

  async function alternarSaiu(id: string, saiu: boolean) {
    await cClientes.atualizar(id, { saiu: !saiu });
    await d.recarregar();
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      {semLink && (
        <p className="border-b border-stone-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">
          Cole o link do Google em Ajustes para liberar o envio.
        </p>
      )}
      <table className="w-full text-left text-sm">
        <thead className="bg-stone-50 text-xs uppercase text-stone-500">
          <tr>
            <th className="px-4 py-3 font-medium">Cliente</th>
            <th className="px-4 py-3 font-medium">Serviço</th>
            <th className="px-4 py-3 font-medium">Atendido em</th>
            <th className="px-4 py-3 font-medium">Pedido previsto</th>
            <th className="px-4 py-3 font-medium">Situação</th>
            <th className="px-4 py-3 font-medium">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {lista.map((a) => {
            const c = d.cliente(a.cliente_id);
            if (!c) return null;
            const st = STATUS[a.status];
            return (
              <tr key={a.id} className="align-top">
                <td className="px-4 py-3">
                  <p className="font-semibold text-stone-900">{c.nome}</p>
                  <p className="text-xs text-stone-500">{foneBonito(c.telefone)}</p>
                  {c.saiu && <p className="text-xs text-red-700">Pediu para não receber mensagens.</p>}
                </td>
                <td className="px-4 py-3 text-stone-700">
                  {a.servico}
                  {a.profissional && <p className="text-xs text-stone-500">com {a.profissional}</p>}
                  {a.nota && <p className="text-xs text-stone-500">Nota registrada: {a.nota}</p>}
                </td>
                <td className="px-4 py-3 text-stone-700">{brData(a.data_hora)}</td>
                <td className="px-4 py-3 text-stone-700">{brData(a.enviar_em)}</td>
                <td className="px-4 py-3"><Selo cor={st.cor}>{st.rotulo}</Selo></td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {!c.saiu && a.status !== "respondeu" && (
                      <Botao onClick={() => envio.abrir(a)} disabled={semLink || envio.ocupado} variante={a.status === "agendado" ? "principal" : "sec"}>
                        <MessageCircle size={16} />
                        {a.status === "agendado" ? "Pedir avaliação" : "Enviar de novo"}
                      </Botao>
                    )}
                    <Botao variante="sec" onClick={() => onRetorno(a)}>Como foi</Botao>
                    <Botao variante="perigo" onClick={() => onApagar(a)}><Trash2 size={16} /></Botao>
                  </div>
                  {envio.confirmando === a.id && <div className="mt-3 space-y-2"><p className="text-xs text-stone-600">Enviou no WhatsApp? Confirme aqui.</p>{envio.erro && <p role="alert" className="text-sm text-stone-700">{envio.erro}</p>}<Botao variante="sec" disabled={envio.ocupado || c.saiu} onClick={() => envio.confirmar(a)}>Confirmar pedido enviado</Botao></div>}
                  <div className="mt-1 flex gap-4">
                    {a.status !== "falhou" && (
                      <Botao variante="link" onClick={() => marcarFalha(a)} className="!min-h-[32px] !px-0 text-xs">O número não funcionou</Botao>
                    )}
                    <Botao variante="link" onClick={() => alternarSaiu(c.id, c.saiu)} className="!min-h-[32px] !px-0 text-xs">
                      {c.saiu ? "Voltar a receber" : "Pediu para sair"}
                    </Botao>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
