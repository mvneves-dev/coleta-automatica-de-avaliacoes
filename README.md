# Pós-atendimento e Avaliações

> **Aplicação online:** [https://mvneves-dev.github.io/coleta-automatica-de-avaliacoes/](https://mvneves-dev.github.io/coleta-automatica-de-avaliacoes/)

Organize atendimentos, prepare convites de avaliação revisáveis e acompanhe respostas e reclamações sem automatizar o contato com clientes.

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-CDN-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

## O problema e a solução

Pequenos negócios podem perder o momento de pedir uma avaliação ou deixar reclamações sem acompanhamento quando dados de atendimento e contatos ficam espalhados entre planilhas e conversas. Também é difícil saber quais convites estão previstos, quais foram enviados e quais clientes pediram para não receber novas mensagens.

Este projeto organiza clientes, atendimentos, convites e retornos em um painel local. O prazo configurado ajuda a identificar atendimentos elegíveis; a equipe revisa a mensagem, abre o WhatsApp e envia manualmente. Respostas, notas e reclamações podem ser registradas depois, sem escolher quem recebe o convite pela satisfação. O sistema não envia mensagens, não consulta avaliações no Google e não mede cliques automaticamente.

## Arquitetura e decisões técnicas

- **Local-first:** clientes, atendimentos, mensagens e configurações são guardados no `localStorage`. `src/nucleo.ts` centraliza as coleções, preserva os registros se a leitura falhar e observa `StorageEvent` para atualizar telas abertas em outras abas da mesma origem.
- **Domínio separado da interface:** regras e operações de dados estão em `src/lib/`; componentes reutilizáveis ficam em `src/components/`; telas e fluxos de uso ficam em `src/telas/`.
- **Tipos de domínio:** `src/lib/tipos.ts` descreve atendimentos, clientes, estados e configurações usados pelas telas.
- **Contato manual:** convites abrem um link `wa.me` com texto preparado. Uma pessoa revisa e envia no WhatsApp e confirma o envio na aplicação.
- **API opcional e agnóstica:** a seção Integrações / API testa endpoints compatíveis com OpenAI Chat Completions (`/chat/completions`). Esse teste não faz parte do fluxo de atendimento e não envia dados de clientes.
- **Consentimento e neutralidade:** clientes marcados como “pediu para sair” ficam fora da fila. A validação dos modelos rejeita termos de incentivo ou direcionamento a avaliações positivas; o mesmo convite é usado para os clientes elegíveis.
- **Limites do armazenamento:** os dados e a chave de API ficam no perfil do navegador, sem criptografia ou sincronização remota. Não use credenciais de produção em dispositivos compartilhados.

```mermaid
flowchart LR
    U[Equipe] --> UI[React: telas e componentes]
    UI --> Hooks[useDados e useEnvio]
    Hooks --> Domain[Atendimentos, clientes e regras de elegibilidade]
    Domain --> Store[(localStorage)]
    Store -->|StorageEvent| Hooks
    UI -->|abre texto preparado| WA[WhatsApp via wa.me]
    UI -->|teste manual opcional| API[Endpoint OpenAI-compatible]
    API -. sem dados dos clientes .-> UI
```

## Funcionalidades e fluxos principais

| Área | Entrega |
| --- | --- |
| **Painel** | Mostra atendimentos, pedidos registrados, reclamações abertas, média das notas informadas e atividade dos últimos sete dias. |
| **Atendimentos** | Cadastra serviço, profissional, cliente e horário; filtra por estado; abre o WhatsApp para revisar o convite e registrar o envio; permite marcar falha e preferência de saída. |
| **Reclamações** | Lista ocorrências abertas ou resolvidas, permite preparar uma mensagem individual de retorno e registrar a resolução. |
| **Como foi** | Registra nota e comentário informados pelo cliente e permite marcar um atendimento como reclamação; não filtra os convites de avaliação pela nota. |
| **Ajustes** | Configura empresa, link do Google, texto dos contatos, atraso previsto, janela de horário e limite diário de avisos. A janela e o limite são avisos operacionais, não uma agenda ou bloqueio automático de envio. |
| **Integrações / API** | Salva chave, URL Base e modelo neste navegador e permite testar a conexão. Não existe integração de envio via UaZapi nem API de avaliações do Google. |

### Fluxo de atendimento

1. Cadastre o atendimento com telefone, serviço, profissional (opcional) e horário. Clientes com o mesmo telefone normalizado são reutilizados.
2. O sistema calcula o horário previsto para o convite a partir do atraso configurado e destaca os atendimentos elegíveis no painel.
3. Na lista, confira a preferência de contato e abra a mensagem preparada no WhatsApp.
4. Revise e envie a mensagem no próprio WhatsApp; volte à aplicação e confirme o envio.
5. Se o cliente responder, registre nota, comentário ou reclamação. A equipe pode acompanhar e marcar reclamações como resolvidas.

Os horários e o limite diário exibem avisos, mas não disparam nem bloqueiam envios. O clique para avaliar leva diretamente ao link informado do Google; o aplicativo não acompanha o resultado.

## Stack tecnológica

| Tecnologia | Versão / papel | Justificativa |
| --- | --- | --- |
| React | 18.3.1 | Componentes, estado e composição das telas. |
| TypeScript | 5.6.3 | Modelos e contratos entre domínio e interface. |
| Vite | 5.4.19 | Servidor local e build de produção. |
| Tailwind CSS | CDN | Classes utilitárias carregadas no `index.html`. |
| lucide-react | 0.462.0 | Ícones de navegação e ações. |
| Recharts | 2.15.4 | Gráfico de atendimentos e convites no painel. |
| date-fns | 3.6.0 | Cálculo de prazos, intervalos e apresentação de datas. |
| localStorage / StorageEvent | API do navegador | Persistência local e atualização entre abas. |

## Estrutura do projeto

```text
src/
├── components/       # Cartões, tabela de atendimentos e elementos de interface
├── lib/              # Coleções, dados de demonstração, tipos, hooks e utilitários
├── telas/            # Painel, atendimentos, reclamações, ajustes e API
├── App.tsx           # Navegação e composição da aplicação
├── main.tsx          # Entrada React
├── nucleo.ts         # Persistência, arquivos e adaptador HTTP
└── vite-env.d.ts     # Tipos do ambiente Vite
```

## Como executar localmente

Requisitos: Node.js e npm.

```powershell
git clone <URL_DO_REPOSITORIO>
Set-Location coleta-automatica-de-avaliacoes
npm install
npm run dev
```

Para criar e validar o build:

```powershell
npm run build
npx tsc --noEmit
```

### Configuração opcional da API

A aplicação funciona sem API. Para testar um provedor compatível, use **Ajustes → Integrações / API** e informe chave, URL Base e modelo. A configuração é salva no `localStorage` do navegador.

Para desenvolvimento local, também é possível copiar `.env.example` para `.env.local` e preencher:

```dotenv
VITE_OPENAI_API_KEY=
VITE_OPENAI_BASE_URL=https://api.openai.com/v1
VITE_OPENAI_MODEL=gpt-4o-mini
```

OpenAI, Groq, OpenRouter e servidores compatíveis, como Ollama local, podem ser testados com a URL e o modelo do provedor. Um endpoint local sem chave deve usar `localhost` ou `127.0.0.1` e permitir chamadas do navegador (CORS). Valores `VITE_*` são incluídos no bundle do cliente; não os use para guardar segredos de produção. O teste envia apenas uma solicitação de conectividade, nunca informações de clientes.

## Roadmap

1. Adicionar testes unitários para normalização de telefones, cálculo de elegibilidade e validação dos modelos de mensagem.
2. Introduzir uma interface de repositório e permitir backend PostgreSQL/Supabase sem acoplar as telas ao armazenamento.
3. Implementar autenticação, isolamento por empresa e trilha de auditoria antes de suportar múltiplas equipes.
4. Avaliar integrações reais de envio e recebimento com consentimento explícito, idempotência e confirmações auditáveis, mantendo revisão humana como padrão.
