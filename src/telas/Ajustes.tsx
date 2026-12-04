import { useState } from "react";
import { Aviso, Botao, Campo, entrada } from "../components/Ui";
import type { Config, Textos } from "../lib/tipos";
import type { Dados } from "../lib/useDados";
import { PROIBIDAS } from "../lib/util";
import IntegracoesApi from "./IntegracoesApi";

export default function Ajustes({ d }: { d: Dados }) {
  const [cfg, setCfg] = useState<Config>(d.cfg);
  const [txt, setTxt] = useState<Textos>(d.txt);
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const mudaC = (k: keyof Config, v: string) => { setCfg({ ...cfg, [k]: v }); setOk(false); };
  const mudaT = (k: keyof Textos, v: string) => { setTxt({ ...txt, [k]: v }); setOk(false); };

  async function salvar() {
    setErro("");
    if (!cfg.empresa.trim()) return setErro("Informe o nome da empresa.");
    if (cfg.link_google && !/^https:\/\//i.test(cfg.link_google.trim())) return setErro("O link do Google deve começar com https://");
    if (!txt.pedido.includes("{link}")) return setErro("A mensagem do pedido precisa ter {link}, onde entra o link do Google.");
    if (cfg.hora_inicio >= cfg.hora_fim) return setErro("O horário de início deve ser antes do fim.");
    if (!(Number(cfg.teto_diario) > 0) || Number(cfg.atraso_horas) < 0) return setErro("Confira o teto diário e o atraso em horas.");
    const ruim = (Object.keys(txt) as (keyof Textos)[]).find((k) => PROIBIDAS.test(txt[k]));
    if (ruim) return setErro("Uma das mensagens oferece vantagem ou pede avaliação positiva. O Google proíbe isso. Tire essa parte para salvar.");
    setSalvando(true);
    try {
      await d.salvarAjustes({ ...cfg, link_google: cfg.link_google.trim() }, txt);
      setOk(true);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível salvar os ajustes.");
    }
    setSalvando(false);
  }

  const area = `${entrada} min-h-[110px] py-2`;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-stone-900">Ajustes</h1>

      <div className="space-y-5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5 lg:space-y-0">
        <div className="space-y-5">
          <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
            <h2 className="font-semibold text-stone-900">Sua empresa e o Google</h2>
            <Campo rotulo="Nome da empresa">
              <input className={entrada} value={cfg.empresa} onChange={(e) => mudaC("empresa", e.target.value)} />
            </Campo>
            <Campo rotulo="Link para pedir avaliações" dica="No Google, abra o Perfil da Empresa, escolha Pedir avaliações e copie o link.">
              <input className={entrada} inputMode="url" placeholder="https://g.page/r/..." value={cfg.link_google} onChange={(e) => mudaC("link_google", e.target.value)} />
            </Campo>
          </section>

          <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
            <h2 className="font-semibold text-stone-900">Quando enviar</h2>
            <Campo rotulo="Esperar quantas horas depois do atendimento" dica="Define a hora prevista de cada pedido.">
              <input type="number" min={0} className={entrada} value={cfg.atraso_horas} onChange={(e) => mudaC("atraso_horas", e.target.value)} />
            </Campo>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Horário a partir de">
                <input type="time" className={entrada} value={cfg.hora_inicio} onChange={(e) => mudaC("hora_inicio", e.target.value)} />
              </Campo>
              <Campo rotulo="Até">
                <input type="time" className={entrada} value={cfg.hora_fim} onChange={(e) => mudaC("hora_fim", e.target.value)} />
              </Campo>
            </div>
            <Campo rotulo="Teto de pedidos por dia">
              <input type="number" min={1} className={entrada} value={cfg.teto_diario} onChange={(e) => mudaC("teto_diario", e.target.value)} />
            </Campo>
            <p className="text-xs text-stone-500">Horário e teto geram avisos na tela de Atendimentos. Quem envia é você.</p>
          </section>
        </div>

        <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
          <h2 className="font-semibold text-stone-900">Mensagens</h2>
          <Aviso>Use {"{nome}"}, {"{empresa}"} e {"{link}"}. Não ofereça desconto, brinde ou vantagem, e não peça avaliação positiva.</Aviso>
          <Campo rotulo="Pedido de avaliação (para todos os clientes elegíveis)">
            <textarea className={area} value={txt.pedido} onChange={(e) => mudaT("pedido", e.target.value)} />
          </Campo>
          <Campo rotulo="Perguntar como foi (separado do pedido)">
            <textarea className={area} value={txt.como_foi} onChange={(e) => mudaT("como_foi", e.target.value)} />
          </Campo>
          <Campo rotulo="Chamar quem reclamou">
            <textarea className={area} value={txt.resolucao} onChange={(e) => mudaT("resolucao", e.target.value)} />
          </Campo>
        </section>
      </div>

      {erro && <Aviso tom="red">{erro}</Aviso>}
      {ok && <Aviso tom="emerald">Ajustes salvos.</Aviso>}
      <Botao onClick={salvar} disabled={salvando} className="w-full lg:w-auto lg:min-w-[220px]">{salvando ? "Salvando..." : "Salvar ajustes"}</Botao>
      <IntegracoesApi />
    </div>
  );
}
