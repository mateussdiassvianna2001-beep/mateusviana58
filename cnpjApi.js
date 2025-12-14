// cnpjApi.js CORRIGIDO E SEGURO
import https from "https";

export function consultarCNPJ(cnpj) {
  return new Promise((resolve) => {
    if (!cnpj)
      return resolve({ erro: true, mensagem: "CNPJ não informado." });

    const clean = String(cnpj).replace(/\D+/g, "");

    if (clean.length !== 14)
      return resolve({ erro: true, mensagem: "CNPJ deve ter 14 dígitos." });

    const url = `https://receitaws.com.br/v1/cnpj/${clean}`;

    const req = https.get(url, (res) => {
      let data = "";

      if (res.statusCode === 429)
        return resolve({ erro: true, mensagem: "Limite diário da API atingido." });

      if (res.statusCode < 200 || res.statusCode >= 300)
        return resolve({ erro: true, mensagem: `Erro HTTP ${res.statusCode}` });

      res.on("data", chunk => (data += chunk));

      res.on("end", () => {
        try {
          const json = JSON.parse(data);

          if (!json || json.status === "ERROR")
            return resolve({ erro: true, mensagem: json?.message || "Erro na API." });

          // retorno padronizado
          return resolve({ erro: false, dados: json });

        } catch (e) {
          resolve({ erro: true, mensagem: "Erro ao interpretar resposta da API." });
        }
      });
    });

    req.on("error", () => {
      resolve({ erro: true, mensagem: "Falha na conexão HTTPS." });
    });

    req.setTimeout(5000, () => {
      req.destroy();
      resolve({ erro: true, mensagem: "Timeout ao consultar CNPJ." });
    });
  });
}
