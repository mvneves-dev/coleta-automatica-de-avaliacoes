import { useState } from "react";
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format, isSameDay, subDays } from "date-fns";
import { Aviso, Botao, Confirmar } from "../components/Ui";
import type { Dados } from "../lib/useDados";

type Props = { d: Dados; ir: (aba: string) => void };

function Numero({ rotulo, valor, destaque }: { rotulo: string; valor: string | number; destaque?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${destaque ? "border-amber-300 bg-amber-50" : "border-stone-200 bg-white"}`}>
      <p className="text-2xl font-bold text-stone-900">{valor}</p>
      <p className="text-xs text-stone-600">{rotulo}</p>
    </div>
  );
}

export default function Painel({ d, ir }: Props) {
  const [confirma, setConfirma] = useState(false);
  const hoje = new Date();
  const at = d.atendimentos;
  const enviados = at.filter((a) => ["enviado", "clicou", "respondeu"].includes(a.status));
  const paraEnviar = at.filter(
    (a) => a.status === "agendado" && new Date(a.enviar_em) <= hoje && !d.cliente(a.cliente_id)?.saiu,
  );
  const abertas = at.filter((a) => a.reclamacao && !a.resolvida);
  const notas = at.filter((a) => a.nota);
  const media = notas.length ? (notas.reduce((s, a) => s + (a.nota ?? 0), 0) / notas.length).toFixed(1).replace(".", ",") : "-";

  const profissionais = [...new Set(at.map((a) => a.profissional || "Sem profissional"))].map((nome) => {
    const atendimentos = at.filter((a) => (a.profissional || "Sem profissional") === nome);
    return { nome, total: atendimentos.length, pendentes: atendimentos.filter((a) => a.status === "agendado" && new Date(a.enviar_em) <= hoje && !d.cliente(a.cliente_id)?.saiu).length, reclamacoes: atendimentos.filter((a) => a.reclamacao && !a.resolvida).length };
  }).sort((a, b) => b.reclamacoes - a.reclamacoes || b.pendentes - a.pendentes);
  const serie = [...Array(7)].map((_, i) => {
    const dia = subDays(hoje, 6 - i);
    const doDia = at.filter((a) => isSameDay(new Date(a.data_hora), dia));
    return {
      dia: format(dia, "dd/MM"),
      Atendimentos: doDia.length,
      "Pedidos enviados": doDia.filter((a) => ["enviado", "clicou", "respondeu"].includes(a.status)).length,
    };
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Pós-atendimento</h1>
        <p className="text-sm text-stone-600">Como andam os pedidos de avaliação de {d.cfg.empresa}.</p>
      </div>

      {!d.cfg.link_google && (
        <Aviso tom="red">
          Falta o link de avaliação do Google. <button className="min-h-11 px-2 font-semibold underline" onClick={() => ir("ajustes")}>Colar agora</button>
        </Aviso>
      )}

      {paraEnviar.length > 0 && (
        <button
          onClick={() => ir("atendimentos")}
          className="w-full rounded-2xl bg-emerald-700 p-4 text-left text-white"
        >
          <p className="text-lg font-semibold">{paraEnviar.length} {paraEnviar.length === 1 ? "cliente espera" : "clientes esperam"} o pedido de avaliação</p>
          <p className="text-sm text-emerald-100">Toque para abrir a fila e enviar pelo WhatsApp.</p>
        </button>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Numero rotulo="Atendimentos cadastrados" valor={at.length} />
        <Numero rotulo="Pedidos enviados" valor={enviados.length} />
        <Numero rotulo="Reclamações abertas" valor={abertas.length} destaque={abertas.length > 0} />
        <Numero rotulo="Nota média informada" valor={media} />
      </div>

      <section className="border-y border-stone-200 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-semibold">Responsáveis pelo retorno</h2><p className="text-sm text-stone-600">Pendências calculadas pelos atendimentos cadastrados.</p></div>
          <button className="min-h-11 rounded-lg bg-stone-900 px-4 text-sm text-white" onClick={() => ir(abertas.length ? "reclamacoes" : "atendimentos")}>{abertas.length ? "Resolver reclamações abertas" : "Abrir atendimentos"}</button>
        </div>
        {profissionais.length ? <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="text-stone-500"><th className="py-2 font-medium">Profissional</th><th className="px-3 py-2 text-right font-medium">Atendimentos</th><th className="px-3 py-2 text-right font-medium">Pedidos pendentes</th><th className="py-2 text-right font-medium">Reclamações abertas</th></tr></thead><tbody>{profissionais.map((p) => <tr key={p.nome} className="border-t border-stone-200"><th className="py-3 font-medium">{p.nome}</th><td className="px-3 text-right">{p.total}</td><td className="px-3 text-right">{p.pendentes}</td><td className="text-right">{p.reclamacoes}</td></tr>)}</tbody></table></div> : <p className="mt-3 text-sm text-stone-500">Cadastre o primeiro atendimento com o nome do profissional para acompanhar os retornos.</p>}
      </section>
      <div className="grid gap-4 lg:grid-cols-5 lg:items-start">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 lg:col-span-3">
          <p className="mb-2 text-sm font-semibold text-stone-800">Últimos 7 dias</p>
          <div className="h-52 lg:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serie}>
                <XAxis dataKey="dia" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} width={24} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Atendimentos" fill="#a8a29e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Pedidos enviados" fill="#047857" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <section className="border-b border-stone-200 pb-4">
            <h2 className="font-semibold">Convites com revisão humana</h2>
            <p className="mt-2 text-sm text-stone-600">O botão de envio abre o WhatsApp com uma mensagem preparada. Revise e envie pelo próprio aplicativo; depois, confirme o envio nesta tela. Envio automático e conexão com UaZapi não estão implementados.</p>
          </section>
          <Aviso>
            <p className="font-semibold">O que é feito à mão</p>
            <p className="mt-1">
              Este sistema não envia sozinho. Ele mostra quem já passou do prazo e abre o WhatsApp com a mensagem pronta; você só aperta enviar. O clique no link do Google também não é medido aqui, porque o link vai direto para o seu Perfil da Empresa.
            </p>
            <p className="mt-2">Todos os clientes elegíveis recebem o mesmo convite, sem seleção pela nota ou oferta de vantagem. Clientes que pediram para sair ficam fora da fila.</p>
          </Aviso>

          {d.temExemplos && (
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <p className="text-sm text-stone-700">Você está vendo dados de exemplo. Quando quiser começar com os seus clientes, apague os exemplos.</p>
              <Botao variante="perigo" onClick={() => setConfirma(true)} className="mt-2">Apagar dados de exemplo</Botao>
            </div>
          )}
        </div>
      </div>
      {confirma && (
        <Confirmar
          texto="Os atendimentos e clientes de exemplo serão apagados. O que você cadastrou fica."
          onSim={async () => { await d.apagarExemplos(); setConfirma(false); }}
          onNao={() => setConfirma(false)}
        />
      )}
    </div>
  );
}
