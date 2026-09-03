const { mkdir, writeFile } = require('node:fs/promises');
const path = require('node:path');

const quantidade = Number(process.argv[2] ?? 1);
const token = process.env.INVERTEXTO_TOKEN;

if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 5) {
  throw new Error('Informe uma quantidade inteira entre 1 e 5. Exemplo: npm run gerar:pessoas -- 3');
}

if (!token) {
  throw new Error('Defina a variavel de ambiente INVERTEXTO_TOKEN antes de gerar as pessoas.');
}

async function gerarPessoa() {
  const url = new URL('https://api.invertexto.com/v1/faker');
  url.searchParams.set('token', token);
  url.searchParams.set('fields', 'name,cpf');
  url.searchParams.set('locale', 'pt_BR');

  const resposta = await fetch(url);

  if (!resposta.ok) {
    throw new Error(`A API Invertexto retornou ${resposta.status}: ${await resposta.text()}`);
  }

  const pessoa = await resposta.json();

  if (typeof pessoa.name !== 'string' || typeof pessoa.cpf !== 'string') {
    throw new Error('A API Invertexto retornou uma pessoa sem nome ou CPF.');
  }

  return { nome: pessoa.name, cpf: pessoa.cpf };
}

async function main() {
  const pessoas = [];

  for (let indice = 0; indice < quantidade; indice += 1) {
    pessoas.push(await gerarPessoa());
  }

  const diretorio = path.join(__dirname, '..', 'data');
  const arquivo = path.join(diretorio, 'pessoas.json');
  await mkdir(diretorio, { recursive: true });
  await writeFile(arquivo, `${JSON.stringify(pessoas, null, 2)}\n`, 'utf8');

  console.log(`${pessoas.length} pessoa(s) salva(s) em data/pessoas.json.`);
}

main().catch((erro) => {
  console.error(`Erro ao gerar pessoas: ${erro.message}`);
  process.exitCode = 1;
});