import { test, expect } from '@playwright/test';

test('Fluxo gerado dinamicamente', async ({ page, context }) => {
  test.setTimeout(120000);

  console.log('Limpando cache e storage da página...');
  await context.clearCookies();
  console.log('Pré-carregando cookies de consentimento...');
  await context.addCookies([
    {
      name: 'CookieConsent',
      value: 'true',
      domain: 'test2.cpfl.com.br',
      path: '/'
    },
    {
      name: 'euconsent-v2',
      value: 'CPrctDAPrctDAAFaEBBENCvCsAP_AAEPAACgAAAAAAEAAABA',
      domain: 'test2.cpfl.com.br',
      path: '/'
    }
  ]);

  console.log('Acessando URL base da CPFL...');
  await page.goto('https://cpfl:iF4%5EIWz%40FI%241@test2.cpfl.com.br', {
    waitUntil: 'load',
    timeout: 60000
  });
  await page.waitForTimeout(2000);
  console.log('URL base carregada');

  try {
    const acceptCookiesBtn = page.getByRole('button', { name: /Aceitar todos os cookies|Accept All Cookies/i });
    if (await acceptCookiesBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await acceptCookiesBtn.click();
      await page.waitForTimeout(1500);
    }
  } catch (error) {
    console.log('Erro ao aceitar cookies iniciais:', error);
  }

  try {
    const entendidoLink = page.locator('a:has-text("Entendi")').first();
    if (await entendidoLink.isVisible({ timeout: 3000 }).catch(() => false)) {
      await entendidoLink.click();
      await page.waitForTimeout(1000);
    }
  } catch (error) {
    console.log('Modal de boas-vindas não encontrado');
  }

  console.log('Navegando para "Ligação Nova"...');
  const acesseBtn = page.locator('a.coh-link.link-title[href="/estou-de-mudanca"]', {
    hasText: /Ligação\s*Nova/i
  }).first();
  await acesseBtn.waitFor({ state: 'visible', timeout: 5000 });
  await page.evaluate(() => {
    const alvo = Array.from(document.querySelectorAll('a.coh-link.link-title[href="/estou-de-mudanca"]'))
      .find((element) => /Ligação\s*Nova/i.test(element.textContent ?? ''));

    if (!alvo) {
      throw new Error('Link "Ligação Nova" não encontrado para clique via JavaScript');
    }

    (alvo as HTMLElement).click();
  });
  await page.waitForURL(/estou-de-mudanca|agencia-virtual/, { timeout: 30000 });
  await page.waitForTimeout(2000);

  const acceptCookiesBtn = page.getByRole('button', { name: /Aceitar todos os cookies|Accept All Cookies/i });
  if (await acceptCookiesBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await acceptCookiesBtn.click();
    await page.waitForTimeout(1500);
  }

  console.log('Clicando em "Pedir ligação"...');
  await page.waitForSelector('#pedir-ligacao', { timeout: 15000 });
  await page.locator('#pedir-ligacao').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.click('#pedir-ligacao', { force: true, timeout: 10000 });
  await page.waitForTimeout(3000);

  const continueBtn = page.getByText('Continuar sem entrar', { exact: false });
  if (await continueBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await continueBtn.click();
    await page.waitForTimeout(2000);
  }

  const perguntaPadrao = page.getByRole('heading', {
    name: 'Seu padrão de entrada já está corretamente instalado, pronto para receber a ligação nova?',
    exact: true
  });
  await expect(perguntaPadrao).toBeVisible();
  await page.getByRole('radio', { name: 'Sim, está', exact: true }).click();
  await page.waitForTimeout(700);

  console.log('Digitando CPF: 407.970.956-08');
  const cpfField = page.locator('#edit-cpfl-webform-titular-comp-cpf-cnpj');
  for (const char of '407.970.956-08') {
    await cpfField.type(char, { delay: 150 });
  }
  await page.click('body');
  await page.waitForTimeout(1500);

  console.log('Digitando Nome: Manuela Alves');
  const nomeField = page.locator('#edit-cpfl-webform-titular-comp-nome-completo-razao-social');
  for (const char of 'Manuela Alves') {
    await nomeField.type(char, { delay: 120 });
  }
  await page.click('body');
  await page.waitForTimeout(5000);

  console.log('Digitando Celular: 11987654321');
  const celularField = page.locator('input[name*="celular"]').first();
  for (const char of '11987654321') {
    await celularField.type(char, { delay: 100 });
  }
  await page.waitForTimeout(1000);
});
