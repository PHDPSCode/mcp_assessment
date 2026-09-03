import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';

type ProcessComEnvFile = NodeJS.Process & {
  loadEnvFile?: (arquivo?: string) => void;
};

(process as ProcessComEnvFile).loadEnvFile?.(resolve(process.cwd(), '.env'));

interface PessoaGerada {
  nome: string;
  cpf: string;
}

async function gerarPessoaDuranteTeste(): Promise<PessoaGerada> {
  const token = process.env.INVERTEXTO_TOKEN;

  if (!token) {
    throw new Error('INVERTEXTO_TOKEN nao foi definido. Use npm run test:pessoa-api.');
  }

  const url = new URL('https://api.invertexto.com/v1/faker');
  url.searchParams.set('token', token);
  url.searchParams.set('fields', 'name,cpf');
  url.searchParams.set('locale', 'pt_BR');

  const resposta = await fetch(url);

  if (!resposta.ok) {
    throw new Error(`A API Invertexto retornou ${resposta.status}: ${await resposta.text()}`);
  }

  const dados: unknown = await resposta.json();
  if (
    typeof dados !== 'object' ||
    dados === null ||
    typeof (dados as { name?: unknown }).name !== 'string' ||
    typeof (dados as { cpf?: unknown }).cpf !== 'string'
  ) {
    throw new Error('A API Invertexto retornou uma pessoa sem nome ou CPF.');
  }

  return {
    nome: (dados as { name: string }).name,
    cpf: (dados as { cpf: string }).cpf,
  };
}

test('Fluxo CPFL com pessoa gerada durante o teste', async ({ page, context }) => {
  test.setTimeout(120000);
  const pessoa = await gerarPessoaDuranteTeste();
  console.log(`Pessoa gerada para esta execucao: ${pessoa.nome}`);

  await context.clearCookies();
  await context.addCookies([
    {
      name: 'CookieConsent',
      value: 'true',
      domain: 'test2.cpfl.com.br',
      path: '/',
    },
    {
      name: 'euconsent-v2',
      value: 'CPrctDAPrctDAAFaEBBENCvCsAP_AAEPAACgAAAAAAEAAABA',
      domain: 'test2.cpfl.com.br',
      path: '/',
    },
  ]);

  await page.goto('https://cpfl:iF4%5EIWz%40FI%241@test2.cpfl.com.br', {
    waitUntil: 'load',
    timeout: 60000,
  });
  await page.waitForTimeout(2000);

  const aceitarCookies = page.getByRole('button', {
    name: /Aceitar todos os cookies|Accept All Cookies/i,
  });
  if (await aceitarCookies.isVisible({ timeout: 3000 }).catch(() => false)) {
    await aceitarCookies.click();
  }

  const entendido = page.locator('a:has-text("Entendi")').first();
  if (await entendido.isVisible({ timeout: 3000 }).catch(() => false)) {
    await entendido.click();
  }

  const ligacaoNova = page
    .locator('a.coh-link.link-title[href="/estou-de-mudanca"]', { hasText: /Ligação\s*Nova/i })
    .first();
  await expect(ligacaoNova).toBeVisible({ timeout: 5000 });
  await page.evaluate(() => {
    const link = Array.from(document.querySelectorAll('a.coh-link.link-title[href="/estou-de-mudanca"]'))
      .find((element) => /Ligação\s*Nova/i.test(element.textContent ?? ''));

    if (!link) {
      throw new Error('Link de Ligação Nova não encontrado.');
    }

    (link as HTMLElement).click();
  });
  await page.waitForURL(/estou-de-mudanca|agencia-virtual/, { timeout: 30000 });

  const pedirLigacao = page.locator('#pedir-ligacao');
  await pedirLigacao.waitFor({ state: 'visible', timeout: 15000 });
  await pedirLigacao.click({ force: true });

  const continuarSemEntrar = page.getByText('Continuar sem entrar', { exact: false });
  if (await continuarSemEntrar.isVisible({ timeout: 5000 }).catch(() => false)) {
    await continuarSemEntrar.click();
  }

  await page.getByRole('radio', { name: 'Sim, está', exact: true }).check();

  const cpf = page.locator('#edit-cpfl-webform-titular-comp-cpf-cnpj');
  await cpf.fill(pessoa.cpf);
  await page.click('body');

  const nome = page.locator('#edit-cpfl-webform-titular-comp-nome-completo-razao-social');
  await nome.fill(pessoa.nome);
  await page.click('body');

  await expect(cpf).toHaveValue(pessoa.cpf);
  await expect(nome).toHaveValue(pessoa.nome);

  const celular = page.locator('input[name*="celular"]').first();
  await celular.fill('11987654321');
  await expect(celular).toHaveValue(/11987654321/);
});