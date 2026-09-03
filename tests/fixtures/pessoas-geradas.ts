import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface PessoaGerada {
  nome: string;
  cpf: string;
}

export function carregarPessoasGeradas(): PessoaGerada[] {
  const arquivo = resolve(process.cwd(), 'data', 'pessoas.json');
  const pessoas: unknown = JSON.parse(readFileSync(arquivo, 'utf8'));

  if (!Array.isArray(pessoas) || pessoas.length === 0) {
    throw new Error('data/pessoas.json deve conter ao menos uma pessoa. Execute npm run gerar:pessoas -- <1..5>.');
  }

  return pessoas.map((pessoa, indice) => {
    if (
      typeof pessoa !== 'object' ||
      pessoa === null ||
      typeof (pessoa as PessoaGerada).nome !== 'string' ||
      typeof (pessoa as PessoaGerada).cpf !== 'string'
    ) {
      throw new Error(`Pessoa invalida no indice ${indice} de data/pessoas.json.`);
    }

    return pessoa as PessoaGerada;
  });
}