import { useState } from "react";
import { cAtendimentos } from "./colecoes";
import type { Atendimento } from "./tipos";
import type { Dados } from "./useDados";
import { linkWhats, preencher } from "./util";

export function useEnvio(d: Dados) {
  const [confirmando, setConfirmando] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const abrir = (a: Atendimento) => {
    const c = d.cliente(a.cliente_id);
    if (!c || c.saiu || !d.cfg.link_google) return;
    setErro(""); setConfirmando(a.id);
    const msg = preencher(d.txt.pedido, { nome: c.nome.split(" ")[0], empresa: d.cfg.empresa, link: d.cfg.link_google });
    window.open(linkWhats(c.telefone, msg), "_blank", "noopener,noreferrer");
  };
  const confirmar = async (a: Atendimento) => {
    if (ocupado || confirmando !== a.id) return;
    setOcupado(true); setErro("");
    try {
      const c = d.cliente(a.cliente_id);
      if (!c || c.saiu) throw new Error("contato indisponível");
      await cAtendimentos.atualizar(a.id, { status: "enviado" });
      await d.recarregar(); setConfirmando("");
    } catch { setErro("Não consegui registrar. Tente confirmar de novo sem reenviar a mensagem."); }
    finally { setOcupado(false); }
  };
  return { confirmando, erro, ocupado, abrir, confirmar };
}
