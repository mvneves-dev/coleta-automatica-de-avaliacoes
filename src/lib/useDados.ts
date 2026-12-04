import { useCallback, useEffect, useMemo, useState } from "react";
import { db } from "../nucleo";
import { cAtendimentos, cClientes, cConfig, cTextos } from "./colecoes";
import { semear } from "./exemplos";
import type { Atendimento, Cliente, Config, ConfigItem, TextoItem, Textos } from "./tipos";

export const PADRAO_CFG: Config = {
  empresa: "Minha Empresa",
  link_google: "",
  atraso_horas: "2",
  hora_inicio: "09:00",
  hora_fim: "19:00",
  teto_diario: "30",
};

export const PADRAO_TXT: Textos = {
  pedido:
    "Oi {nome}, aqui é da {empresa}! Obrigado por ter vindo hoje. Se puder contar como foi a sua experiência, a sua opinião ajuda outras pessoas a nos conhecerem. É rapidinho: {link}",
  como_foi:
    "Oi {nome}, como foi o seu atendimento na {empresa}? Se algo não saiu como você esperava, me conta por aqui que eu resolvo pessoalmente.",
  resolucao:
    "Oi {nome}, aqui é da {empresa}. Vi o que você contou sobre o atendimento e quero resolver. Podemos conversar?",
};

let semeando: Promise<void> | null = null;

export function useDados() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [cfgItens, setCfgItens] = useState<ConfigItem[]>([]);
  const [txtItens, setTxtItens] = useState<TextoItem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const recarregar = useCallback(async () => {
    try {
      setErro("");
      let [c, a, g, t] = await Promise.all([
        cClientes.listar(),
        cAtendimentos.listar(),
        cConfig.listar(),
        cTextos.listar(),
      ]);
      if (c.length === 0 && a.length === 0 && !g.some((x) => x.chave === "semeado")) {
        const tarefa = semeando ?? (semeando = semear());
        try {
          await tarefa;
        } finally {
          if (semeando === tarefa) semeando = null;
        }
        [c, a, g] = await Promise.all([cClientes.listar(), cAtendimentos.listar(), cConfig.listar()]);
      }
      setClientes(c);
      setAtendimentos(a);
      setCfgItens(g);
      setTxtItens(t);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível carregar os dados agora.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void recarregar();
    return db.observar(() => { void recarregar(); });
  }, [recarregar]);

  const cfg = useMemo<Config>(() => {
    const o = Object.fromEntries(cfgItens.map((x) => [x.chave, x.valor]));
    return { ...PADRAO_CFG, ...o };
  }, [cfgItens]);

  const txt = useMemo<Textos>(() => {
    const o = Object.fromEntries(txtItens.map((x) => [x.chave, x.conteudo]));
    return { ...PADRAO_TXT, ...o };
  }, [txtItens]);

  const cliente = useCallback((id: string) => clientes.find((c) => c.id === id), [clientes]);

  async function salvarAjustes(novaCfg: Config, novoTxt: Textos) {
    for (const [k, v] of Object.entries(novaCfg)) {
      const ex = cfgItens.find((x) => x.chave === k);
      if (ex) await cConfig.atualizar(ex.id, { valor: v });
      else await cConfig.criar({ chave: k, valor: v });
    }
    for (const [k, v] of Object.entries(novoTxt)) {
      const ex = txtItens.find((x) => x.chave === k);
      if (ex) await cTextos.atualizar(ex.id, { conteudo: v });
      else await cTextos.criar({ chave: k, conteudo: v });
    }
    await recarregar();
  }

  const temExemplos = clientes.some((c) => c.exemplo) || atendimentos.some((a) => a.exemplo);

  async function apagarExemplos() {
    for (const a of atendimentos.filter((x) => x.exemplo)) await cAtendimentos.remover(a.id);
    for (const c of clientes.filter((x) => x.exemplo)) await cClientes.remover(c.id);
    await recarregar();
  }

  return {
    clientes, atendimentos, cfg, txt, carregando, erro,
    recarregar, cliente, salvarAjustes, temExemplos, apagarExemplos,
  };
}

export type Dados = ReturnType<typeof useDados>;
