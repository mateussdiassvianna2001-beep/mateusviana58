/**
 * src/validador.js
 * Validador CPF/CNPJ (Node + Browser)
 */

/** Remove tudo que não for dígito */
function somenteDigitos(s) {
  return String(s || '').replace(/\D+/g, '');
}

function tipoDocumento(s) {
  const d = somenteDigitos(s);
  if (d.length === 11) return 'CPF';
  if (d.length === 14) return 'CNPJ';
  return null;
}

function éSequencia(digits) {
  if (!digits) return false;
  return /^(\d)\1+$/.test(digits);
}

/* ---------- CPF ---------- */
function calculaDigitoCPF(digits) {
  const arr = String(digits).split('').map(Number);
  const pesoInicial = arr.length + 1;
  let soma = 0;

  for (let i = 0; i < arr.length; i++) {
    soma += arr[i] * (pesoInicial - i);
  }

  const resto = soma % 11;
  return (resto < 2) ? 0 : 11 - resto;
}

function formatCPF(clean) {
  const d = somenteDigitos(clean);
  if (d.length !== 11) return d;
  return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6,9)}-${d.slice(9,11)}`;
}

function validarCPF(cpfRaw) {
  const clean = somenteDigitos(cpfRaw);

  if (clean.length !== 11)
    return { valido: false, tipo: 'CPF', clean, formatado: formatCPF(clean), motivo: 'CPF deve ter 11 dígitos' };

  if (éSequencia(clean))
    return { valido: false, tipo: 'CPF', clean, formatado: formatCPF(clean), motivo: 'Sequência inválida' };

  const nove = clean.slice(0, 9);
  const dig1 = calculaDigitoCPF(nove);
  const dig2 = calculaDigitoCPF(nove + String(dig1));
  const esperado = `${dig1}${dig2}`;
  const atual = clean.slice(9, 11);
  const valido = atual === esperado;

  return {
    valido,
    tipo: 'CPF',
    clean,
    formatado: formatCPF(clean),
    motivo: valido ? undefined : `Dígitos verificadores incorretos (esperado ${esperado}, veio ${atual})`
  };
}

/* ---------- CNPJ ---------- */
function calculaDigitoCNPJ(digits) {
  const arr = String(digits).split('').map(Number);
  const pesosPara12 = [5,4,3,2,9,8,7,6,5,4,3,2];
  const pesosPara13 = [6,5,4,3,2,9,8,7,6,5,4,3,2];
  const pesos = arr.length === 12 ? pesosPara12 : pesosPara13;

  let soma = 0;
  for (let i = 0; i < arr.length; i++) {
    soma += arr[i] * pesos[i];
  }

  const resto = soma % 11;
  return (resto < 2) ? 0 : 11 - resto;
}

function formatCNPJ(clean) {
  const d = somenteDigitos(clean);
  if (d.length !== 14) return d;
  return `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5,8)}/${d.slice(8,12)}-${d.slice(12,14)}`;
}

function validarCNPJ(cnpjRaw) {
  const clean = somenteDigitos(cnpjRaw);

  if (clean.length !== 14)
    return { valido: false, tipo: 'CNPJ', clean, formatado: formatCNPJ(clean), motivo: 'CNPJ deve ter 14 dígitos' };

  if (éSequencia(clean))
    return { valido: false, tipo: 'CNPJ', clean, formatado: formatCNPJ(clean), motivo: 'Sequência inválida' };

  const doze = clean.slice(0, 12);
  const dig1 = calculaDigitoCNPJ(doze);
  const dig2 = calculaDigitoCNPJ(doze + String(dig1));
  const esperado = `${dig1}${dig2}`;
  const atual = clean.slice(12, 14);
  const valido = atual === esperado;

  return {
    valido,
    tipo: 'CNPJ',
    clean,
    formatado: formatCNPJ(clean),
    motivo: valido ? undefined : `Dígitos verificadores incorretos (esperado ${esperado}, veio ${atual})`
  };
}

/* ---------- Geral ---------- */
function validarDocumento(raw) {
  const tipo = tipoDocumento(raw);
  if (tipo === 'CPF') return validarCPF(raw);
  if (tipo === 'CNPJ') return validarCNPJ(raw);

  return {
    valido: false,
    tipo: null,
    clean: somenteDigitos(raw),
    formatado: null,
    motivo: 'Documento com tamanho inválido'
  };
}

/* ---------- Export Node.js ---------- */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    validarDocumento,
    validarCPF,
    validarCNPJ,
    formatCPF,
    formatCNPJ,
    somenteDigitos
  };
}

/* ---------- Disponibiliza no Browser ---------- */
if (typeof window !== 'undefined') {
  window.Validador = {
    validarDocumento,
    validarCPF,
    validarCNPJ,
    formatCPF,
    formatCNPJ,
    somenteDigitos
  };
}
