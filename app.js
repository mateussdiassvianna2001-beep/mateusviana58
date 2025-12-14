/* public/app.js - versão INSANA ULTRA COMPLETA LEGÍVEL */

function somenteDigitos(s) {
  return String(s || '').replace(/\D+/g, '');
}

function tipoDocumento(s) {
  const d = somenteDigitos(s);
  if (d.length === 11) return 'CPF';
  if (d.length === 14) return 'CNPJ';
  return null;
}

function eSequencia(d) {
  return /^(\d)\1+$/.test(d);
}

/* ---- VALIDADORES ---- */

function calculaDigitoCPF(digits) {
  const arr = String(digits).split('').map(Number);
  let soma = 0;
  for (let i = 0; i < arr.length; i++) soma += arr[i] * ((arr.length + 1) - i);
  let resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

function calculaDigitoCNPJ(digits) {
  const arr = String(digits).split('').map(Number);
  const pesos12 = [5,4,3,2,9,8,7,6,5,4,3,2];
  const pesos13 = [6,5,4,3,2,9,8,7,6,5,4,3,2];
  const pesos = arr.length === 12 ? pesos12 : pesos13;

  let soma = 0;
  for (let i = 0; i < arr.length; i++) soma += arr[i] * pesos[i];
  let resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

function formatCPF(c) {
  const d = somenteDigitos(c);
  return d.length === 11
    ? `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6,9)}-${d.slice(9)}`
    : d;
}

function formatCNPJ(c) {
  const d = somenteDigitos(c);
  return d.length === 14
    ? `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5,8)}/${d.slice(8,12)}-${d.slice(12)}`
    : d;
}

function formatarDataISO(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return ""; // se der NaN, deixa em branco
  const dia = String(d.getDate()).padStart(2,'0');
  const mes = String(d.getMonth()+1).padStart(2,'0');
  const ano = d.getFullYear();
  const hora = String(d.getHours()).padStart(2,'0');
  const min = String(d.getMinutes()).padStart(2,'0');
  const seg = String(d.getSeconds()).padStart(2,'0');
  return `${dia}/${mes}/${ano} ${hora}:${min}:${seg}`;
}

function validarCPF(raw) {
  const clean = somenteDigitos(raw);
  if (clean.length !== 11) return { valido: false, tipo: 'CPF', clean, formatado: formatCPF(clean), motivo: 'CPF deve ter 11 dígitos' };
  if (eSequencia(clean)) return { valido: false, tipo: 'CPF', clean, formatado: formatCPF(clean), motivo: 'Sequência inválida' };
  
  const d1 = calculaDigitoCPF(clean.slice(0,9));
  const d2 = calculaDigitoCPF(clean.slice(0,9) + d1);
  const esperado = `${d1}${d2}`;

  return {
    valido: clean.slice(9) === esperado,
    tipo: 'CPF',
    clean,
    formatado: formatCPF(clean),
    motivo: clean.slice(9) === esperado ? null : "Dígitos verificadores incorretos"
  };
}

function validarCNPJ(raw) {
  const clean = somenteDigitos(raw);
  if (clean.length !== 14) return { valido: false, tipo: 'CNPJ', clean, formatado: formatCNPJ(clean), motivo: 'CNPJ deve ter 14 dígitos' };
  if (eSequencia(clean)) return { valido: false, tipo: 'CNPJ', clean, formatado: formatCNPJ(clean), motivo: 'Sequência inválida' };

  const d1 = calculaDigitoCNPJ(clean.slice(0,12));
  const d2 = calculaDigitoCNPJ(clean.slice(0,12) + d1);
  const esperado = `${d1}${d2}`;

  return {
    valido: clean.slice(12) === esperado,
    tipo: 'CNPJ',
    clean,
    formatado: formatCNPJ(clean),
    motivo: clean.slice(12) === esperado ? null : "Dígitos verificadores incorretos"
  };
}

function validarDocumento(raw) {
  const tipo = tipoDocumento(raw);
  if (tipo === "CPF") return validarCPF(raw);
  if (tipo === "CNPJ") return validarCNPJ(raw);
  return { valido: false, tipo: null, clean: somenteDigitos(raw), motivo: "Documento inválido" };
}

/* ---- CONSULTA CNPJ (via backend) ---- */

async function consultarCNPJ_backend(cnpj) {
  try {
    const clean = somenteDigitos(cnpj);
    const url = `/api/cnpj/${clean}`;
    const r = await fetch(url);

    if (!r.ok) {
      return { erro: true, mensagem: "Backend não respondeu (404/500)" };
    }

    return await r.json();
  } catch (e) {
    return { erro: true, mensagem: "Falha na consulta ao backend" };
  }
}

/* ---- EVENTO DO BOTÃO VALIDAR ---- */

document.getElementById("btn").addEventListener("click", async () => {
  const valor = document.getElementById("doc").value.trim();
  const r = validarDocumento(valor);

  const resultado = document.getElementById("resultado");
  resultado.style.display = "block";

  let html = `
    <div><strong>📄 Tipo:</strong> ${r.tipo || "-"}</div>
    <div><strong>🔢 Limpo:</strong> ${r.clean}</div>
    <div><strong>📝 Formatado:</strong> ${r.formatado || "-"}</div>
    <div><strong>Status:</strong> ${r.valido ? "✅ VÁLIDO" : "❌ INVÁLIDO"}</div>
  `;

  if (r.motivo) {
    html += `<div><strong>Motivo:</strong> ${r.motivo}</div>`;
  }

  if (r.tipo === "CNPJ" && r.valido) {
    resultado.innerHTML = html + "<hr>Consultando dados do CNPJ...";
    const consulta = await consultarCNPJ_backend(r.clean);

    if (consulta.erro) {
      html += `<hr><div><strong>⚠️ Erro na consulta:</strong> ${consulta.mensagem}</div>`;
    } else {
      const d = consulta.dados || consulta;

      // Exibir atividades secundárias como lista
      const atividadesSecundarias = d.atividades_secundarias?.map(a => `<li>${a.text}</li>`).join("") || "-";

      html += `
        <hr>
        <div><strong>🏢 Razão Social:</strong> ${d.nome || "-"}</div>
        <div><strong>🪧 Fantasia:</strong> ${d.fantasia || "-"}</div>
        <div><strong>📌 Situação:</strong> ${d.situacao || "-"}</div>
        <div><strong>📅 Data da Situação:</strong> ${d.data_situacao ? formatarDataISO(d.data_situacao) : ""}</div>
        <div><strong>🏷 Tipo:</strong> ${d.tipo || "-"}</div>
        <div><strong>📦 Porte:</strong> ${d.porte || "-"}</div>
        <div><strong>⚖️ Natureza Jurídica:</strong> ${d.natureza_juridica || "-"}</div>
        <div><strong>💰 Capital Social:</strong> R$ ${d.capital_social || "-"}</div>
        <div><strong>🛠 Atividade Principal:</strong> ${d.atividade_principal?.[0]?.text || "-"}</div>
        <div><strong>🧾 Atividades Secundárias:</strong><ul>${atividadesSecundarias}</ul></div>
        <div><strong>🌎 UF:</strong> ${d.uf || "-"}</div>
        <div><strong>🏙 Cidade:</strong> ${d.municipio || "-"}</div>
        <div><strong>🏘 Bairro:</strong> ${d.bairro || "-"}</div>
        <div><strong>📍 Endereço:</strong> ${d.logradouro || "-"}, ${d.numero || "-"}${d.complemento ? " - " + d.complemento : ""}</div>
        <div><strong>📮 CEP:</strong> ${d.cep || "-"}</div>
        <div><strong>✉️ Email:</strong> ${d.email || "-"}</div>
        <div><strong>📞 Telefone:</strong> ${d.telefone || "-"}</div>
        <div><strong>✅ Simples Nacional:</strong> ${d.simples?.optante ? "Sim" : "Não"}</div>
        <div><strong>📅 Data Opção Simples:</strong> ${d.simples?.data_opcao ? formatarDataISO(d.simples.data_opcao) : ""}</div>
        <div><strong>📅 Data Exclusão Simples:</strong> ${d.simples?.data_exclusao ? formatarDataISO(d.simples.data_exclusao) : ""}</div>
        <div><strong>✅ SIMEI:</strong> ${d.simei?.optante ? "Sim" : "Não"}</div>
        <div><strong>📅 Data Opção SIMEI:</strong> ${d.simei?.data_opcao ? formatarDataISO(d.simei.data_opcao) : ""}</div>
        <div><strong>📅 Data Exclusão SIMEI:</strong> ${d.simei?.data_exclusao ? formatarDataISO(d.simei.data_exclusao) : ""}</div>
        <div><strong>🔄 Última Atualização:</strong> ${d.ultima_atualizacao ? formatarDataISO(d.ultima_atualizacao) : ""}</div>
        <div><strong>📊 Status:</strong> ${d.status || "-"}</div>
        <div><strong>⚠️ Motivo Situação:</strong> ${d.motivo_situacao || "-"}</div>
        <div><strong>📌 Situação Especial:</strong> ${d.situacao_especial || "-"}</div>
        <div><strong>📅 Data Situação Especial:</strong> ${d.data_situacao_especial ? formatarDataISO(d.data_situacao_especial) : ""}</div>
        <div><strong>🏛 EFR:</strong> ${d.efr || "-"}</div>
        <div><strong>👥 QSA:</strong> ${d.qsa?.length ? JSON.stringify(d.qsa) : "-"}</div>
        <div><strong>🗂 Extra:</strong> ${JSON.stringify(d.extra) || "-"}</div>
        <div><strong>💳 Billing:</strong> ${JSON.stringify(d.billing) || "-"}</div>
      `;
    }
  }

  resultado.innerHTML = html;
});

/* ---- BOTÃO FORMATAR ---- */
document.getElementById("btnFormat").addEventListener("click", () => {
  const v = document.getElementById("doc").value.trim();
  const d = somenteDigitos(v);
  document.getElementById("doc").value =
    d.length === 11 ? formatCPF(d) :
    d.length === 14 ? formatCNPJ(d) :
    v;
});

console.log("%cValidador carregado (versão ULTRA COMPLETA LEGÍVEL).", "color:#00ff90;font-weight:bold;font-size:14px");
