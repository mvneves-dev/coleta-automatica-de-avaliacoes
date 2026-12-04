import { format } from "date-fns";
import type { Config, Status } from "./tipos";

export const brData = (iso: string) => format(new Date(iso), "dd/MM/yyyy HH:mm");
export const brDia = (iso: string) => format(new Date(iso), "dd/MM/yyyy");
export const soDigitos = (s: string) => s.replace(/\D/g, "");

export function normalizarTel(s: string) {
  const d = soDigitos(s);
  return d.length >= 12 && d.startsWith("55") ? d : "55" + d;
}

export function telValido(s: string) {
  const n = normalizarTel(s).length;
  return n === 12 || n === 13;
}

export function foneBonito(t: string) {
  const d = t.replace(/^55/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return t;
}

export const preencher = (t: string, v: Record<string, string>) =>
  t.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);

export const linkWhats = (tel: string, msg: string) =>
  `https://wa.me/${tel}?text=${encodeURIComponent(msg)}`;

export const PROIBIDAS =
  /desconto|brinde|cupom|gr[aá]tis|sorteio|pr[eê]mio|cashback|5 estrelas|cinco estrelas|nota 10|avalie bem|avalia[cç][aã]o positiva|s[oó] se (gostou|estiver satisfeit)/i;

export function dentroDaJanela(cfg: Config, d = new Date()) {
  const hm = format(d, "HH:mm");
  return hm >= cfg.hora_inicio && hm <= cfg.hora_fim;
}

export const STATUS: Record<Status, { rotulo: string; cor: string }> = {
  agendado: { rotulo: "A enviar", cor: "bg-amber-100 text-amber-800" },
  enviado: { rotulo: "Pedido enviado", cor: "bg-emerald-100 text-emerald-800" },
  clicou: { rotulo: "Abriu o link", cor: "bg-sky-100 text-sky-800" },
  respondeu: { rotulo: "Respondeu", cor: "bg-violet-100 text-violet-800" },
  falhou: { rotulo: "Número falhou", cor: "bg-red-100 text-red-800" },
};
