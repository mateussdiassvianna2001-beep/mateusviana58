// server.js CORRIGIDO
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { consultarCNPJ } from "./cnpjApi.js";

const app = express();
app.use(cors());
app.use(express.json());

// corrigir dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// servir arquivos estáticos
app.use(express.static(path.join(__dirname, "public")));

// rota da API
app.get("/api/cnpj/:cnpj", async (req, res) => {
  const resposta = await consultarCNPJ(req.params.cnpj);

  // garantir que sempre exista os campos:
  return res.json({
    erro: resposta.erro || false,
    dados: resposta.dados || null,
    mensagem: resposta.mensagem || null
  });
});

// iniciar servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🔥 Servidor rodando em http://localhost:${PORT}`);
});
