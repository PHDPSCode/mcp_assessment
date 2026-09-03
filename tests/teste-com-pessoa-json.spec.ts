import { test, expect } from '@playwright/test';
import { carregarPessoasGeradas } from './fixtures/pessoas-geradas';

test('Fluxo CPFL com pessoa do JSON', async ({ page, context }) => {
  const pessoas = carregarPessoasGeradas();
  const indice = Number(process.env.PESSOA_JSON_INDICE ?? 0);

  if (!Number.isInteger(indice) || indice < 0 || indice >= pessoas.length) {
    throw new Error(`PESSOA_JSON_INDICE deve estar entre 0 e ${pessoas.length - 1}.`);
  }

  const pessoa = pessoas[indice];
  test.setTimeout(120000);

  console.log(`Usando a pessoa ${indice + 1} do JSON: ${pessoa.nome}`);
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
  await ligacaoNova.click();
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