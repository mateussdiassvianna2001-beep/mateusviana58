// src/test.js
const { validarDocumento } = require('./validador');
const { consultarCNPJ } = require('./cnpjApi');

const exemplos = [
  '111.444.777-35',
  '123.456.789-09',
  '000.000.000-00',
  '45.723.174/0001-10',
  '11.222.333/0001-81',
  '123',
];

console.log("\n--- Testes de CPF/CNPJ ---");
for (const e of exemplos) {
  console.log('Entrada:', e, '\n->', validarDocumento(e), '\n');
}

console.log("\n--- Consulta de CNPJ ---");
consultarCNPJ("27865757000102")
  .then(r => console.log(r))
  .catch(err => console.log("Erro:", err));
