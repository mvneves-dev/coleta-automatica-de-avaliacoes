import { db } from "../nucleo";
import type { Atendimento, Cliente, ConfigItem, TextoItem } from "./tipos";

export const cClientes = db.colecao<Cliente>("clientes");
export const cAtendimentos = db.colecao<Atendimento>("atendimentos");
export const cConfig = db.colecao<ConfigItem>("configuracoes");
export const cTextos = db.colecao<TextoItem>("textos");
