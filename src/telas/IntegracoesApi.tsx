import { useEffect, useState } from "react";
import { Aviso, Botao, Campo, entrada } from "../components/Ui";
import { ia, lerConfiguracaoApi, salvarConfiguracaoApi, type ConfiguracaoApi } from "../nucleo";

const PADRAO: ConfiguracaoApi = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
};

function mensagemErro(erro: unknown): string {
  return erro instanceof Error ? erro.message : "Não foi possível concluir a operação.";
}

export default function IntegracoesApi() {
  const [config, setConfig] = useState(PADRAO);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [testando, setTestando] = useState(false);

  useEffect(() => {
    try {
      setConfig(lerConfiguracaoApi());
    } catch (falha) {
      setErro(mensagemErro(falha));
    }
  }, []);

  function salvar() {
    setErro("");
    setSucesso("");
    try {
      salvarConfiguracaoApi(config);
      setConfig(lerConfiguracaoApi());
      setSucesso("Configuração salva neste navegador.");
    } catch (falha) {
      setErro(mensagemErro(falha));
    }
  }

  async function testar() {
    setTestando(true);
    setErro("");
    setSucesso("");
    try {
      salvarConfiguracaoApi(config);
      const resposta = await ia.perguntar(
        "Responda apenas: Conexão estabelecida.",
        { systemPrompt: "Esta é uma verificação de conexão. Siga literalmente a instrução do usuário." },
      );
      setConfig(lerConfiguracaoApi());
      setSucesso(`A API respondeu: ${resposta}`);
    } catch (falha) {
      setErro(mensagemErro(falha));
    } finally {
      setTestando(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4">
      <div>
        <h2 className="font-semibold text-stone-900">Integrações / API (opcional)</h2>
        <p className="text-sm text-stone-600">Configure e teste um endpoint compatível com OpenAI Chat Completions. A API não participa do fluxo de atendimento nem envia mensagens.</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Campo rotulo="Chave de API">
          <input
            type="password"
            autoComplete="new-password"
            spellCheck={false}
            className={entrada}
            value={config.apiKey}
            onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
            placeholder="sk-..."
          />
        </Campo>
        <Campo rotulo="Modelo">
          <input className={entrada} value={config.model} onChange={(e) => setConfig({ ...config, model: e.target.value })} placeholder="gpt-4o-mini" />
        </Campo>
      </div>
      <Campo rotulo="URL Base" dica="Use a URL base do provedor, sem /chat/completions.">
        <input className={entrada} type="url" value={config.baseUrl} onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })} placeholder="https://api.openai.com/v1" />
      </Campo>
      <div className="flex flex-wrap gap-2">
        <Botao variante="sec" onClick={salvar}>Salvar configuração</Botao>
        <Botao onClick={testar} disabled={testando}>{testando ? "Testando..." : "Testar conexão"}</Botao>
      </div>
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      {sucesso && <p role="status" className="text-sm text-emerald-700">{sucesso}</p>}
      <Aviso>
        A chave fica no armazenamento local deste navegador e não é criptografada. Não use credenciais de produção em computadores compartilhados. Variáveis <code>VITE_*</code> também são expostas no bundle do cliente.
      </Aviso>
      <p className="text-xs text-stone-500">Provedores compatíveis incluem OpenAI, Groq, OpenRouter e servidores locais como Ollama. Para usar um endpoint local sem chave, informe localhost; o servidor deve permitir chamadas do navegador.</p>
    </section>
  );
}
