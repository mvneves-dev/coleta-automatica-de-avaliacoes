import { addHours, subDays, subHours } from "date-fns";
import { cAtendimentos, cClientes, cConfig } from "./colecoes";
import type { Status } from "./tipos";

type Ex = {
  nome: string;
  tel: string;
  servico: string;
  prof: string;
  quando: Date;
  status: Status;
  nota?: number;
  comentario?: string;
  reclamacao?: boolean;
  saiu?: boolean;
};

export async function semear() {
  const agora = new Date();
  const lista: Ex[] = [
    { nome: "Ana Souza", tel: "5511999990001", servico: "Corte e escova", prof: "Camila", quando: subHours(agora, 4), status: "agendado" },
    { nome: "Bruno Lima", tel: "5511999990002", servico: "Barba", prof: "Rafael", quando: subHours(agora, 1), status: "agendado" },
    { nome: "Carla Mendes", tel: "5511999990003", servico: "Coloração", prof: "Camila", quando: subDays(agora, 1), status: "enviado" },
    { nome: "Diego Alves", tel: "5511999990004", servico: "Corte", prof: "Rafael", quando: subDays(agora, 2), status: "respondeu", nota: 5, comentario: "Atendimento ótimo." },
    { nome: "Elisa Rocha", tel: "5511999990005", servico: "Manicure", prof: "Joana", quando: subDays(agora, 2), status: "respondeu", nota: 2, comentario: "Esperei 40 minutos além do horário marcado.", reclamacao: true },
    { nome: "Fábio Nunes", tel: "5511999990006", servico: "Corte e barba", prof: "Rafael", quando: subDays(agora, 3), status: "respondeu", nota: 1, comentario: "Cortaram mais curto do que eu pedi.", reclamacao: true },
    { nome: "Gabi Torres", tel: "5511999990007", servico: "Hidratação", prof: "Joana", quando: subDays(agora, 4), status: "falhou" },
    { nome: "Heitor Dias", tel: "5511999990008", servico: "Corte", prof: "Camila", quando: subHours(agora, 5), status: "agendado", saiu: true },
  ];
  for (const e of lista) {
    const c = await cClientes.criar({ nome: e.nome, telefone: e.tel, saiu: !!e.saiu, exemplo: true });
    await cAtendimentos.criar({
      cliente_id: c.id,
      data_hora: e.quando.toISOString(),
      servico: e.servico,
      profissional: e.prof,
      enviar_em: addHours(e.quando, 2).toISOString(),
      status: e.status,
      nota: e.nota,
      comentario: e.comentario,
      reclamacao: !!e.reclamacao,
      resolvida: false,
      exemplo: true,
    });
  }
  await cConfig.criar({ chave: "semeado", valor: "1" });
}
