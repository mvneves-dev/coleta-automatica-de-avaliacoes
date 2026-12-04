export type Status = "agendado" | "enviado" | "clicou" | "respondeu" | "falhou";

export type Base = { id: string; criado_em: string; atualizado_em: string };

export type Cliente = Base & {
  nome: string;
  telefone: string;
  saiu: boolean;
  exemplo?: boolean;
};

export type Atendimento = Base & {
  cliente_id: string;
  data_hora: string;
  servico: string;
  profissional: string;
  enviar_em: string;
  status: Status;
  link_clicado_em?: string;
  nota?: number;
  comentario?: string;
  reclamacao: boolean;
  resolvida?: boolean;
  exemplo?: boolean;
};

export type ConfigItem = Base & { chave: string; valor: string };
export type TextoItem = Base & { chave: string; conteudo: string };

export type Config = {
  empresa: string;
  link_google: string;
  atraso_horas: string;
  hora_inicio: string;
  hora_fim: string;
  teto_diario: string;
};

export type Textos = { pedido: string; como_foi: string; resolucao: string };
