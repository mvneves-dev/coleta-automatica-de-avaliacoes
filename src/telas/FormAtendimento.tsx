import { useState } from "react";
import { addHours, format } from "date-fns";
import { Botao, Campo, Modal, entrada } from "../components/Ui";
import { cAtendimentos, cClientes } from "../lib/colecoes";
import type { Dados } from "../lib/useDados";
import { normalizarTel, telValido } from "../lib/util";

export default function FormAtendimento({ d, onFechar }: { d: Dados; onFechar: () => void }) {
  const [nome, setNome] = useState("");
  const [tel, setTel] = useState("");
  const [servico, setServico] = useState("");
  const [prof, setProf] = useState("");
  const [quando, setQuando] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (!nome.trim()) return setErro("Informe o nome do cliente.");
    if (!telValido(tel)) return setErro("Informe o WhatsApp com DDD, por exemplo (11) 99999-0000.");
    if (!servico.trim()) return setErro("Informe o serviço ou a compra.");
    if (!quando) return setErro("Informe a data e a hora do atendimento.");
    setSalvando(true);
    setErro("");
    try {
      const telefone = normalizarTel(tel);
      const clientesAtuais = await cClientes.listar();
      let c = clientesAtuais.find((x) => x.telefone === telefone);
      if (!c) c = await cClientes.criar({ nome: nome.trim(), telefone, saiu: false });
      const data = new Date(quando);
      await cAtendimentos.criar({
        cliente_id: c.id,
        data_hora: data.toISOString(),
        servico: servico.trim(),
        profissional: prof.trim(),
        enviar_em: addHours(data, Number(d.cfg.atraso_horas) || 0).toISOString(),
        status: "agendado",
        reclamacao: false,
      });
      await d.recarregar();
      onFechar();
    } catch {
      setErro("Não foi possível salvar. Tente de novo.");
      setSalvando(false);
    }
  }

  return (
    <Modal titulo="Novo atendimento" onFechar={onFechar}>
      <div className="space-y-3">
        <Campo rotulo="Nome do cliente">
          <input className={entrada} value={nome} onChange={(e) => setNome(e.target.value)} />
        </Campo>
        <Campo rotulo="WhatsApp" dica="Com DDD. O 55 do Brasil é colocado sozinho.">
          <input className={entrada} inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} />
        </Campo>
        <Campo rotulo="Serviço ou compra">
          <input className={entrada} value={servico} onChange={(e) => setServico(e.target.value)} />
        </Campo>
        <Campo rotulo="Profissional (opcional)">
          <input className={entrada} value={prof} onChange={(e) => setProf(e.target.value)} />
        </Campo>
        <Campo rotulo="Data e hora do atendimento">
          <input type="datetime-local" className={entrada} value={quando} onChange={(e) => setQuando(e.target.value)} />
        </Campo>
        {erro && <p className="text-sm text-red-700">{erro}</p>}
        <Botao onClick={salvar} disabled={salvando} className="w-full">
          {salvando ? "Salvando..." : "Salvar atendimento"}
        </Botao>
      </div>
    </Modal>
  );
}
