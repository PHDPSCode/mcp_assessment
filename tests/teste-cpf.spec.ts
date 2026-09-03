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
  console.log('✅ URL base carregada');

  try {
    const acceptCookiesBtn = page.getByRole('button', { name: /Aceitar todos os cookies|Accept All Cookies/i });
    if (await acceptCookiesBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('⚠️ Modal de cookies apareceu, aceitando...');
      await acceptCookiesBtn.click();
      await page.waitForTimeout(1500);
      console.log('✅ Cookies aceitos');
    } else {
      console.log('⚠️ Modal de cookies não apareceu');
    }
  } catch (e) {
    console.log('⚠️ Erro ao aceitar cookies iniciais:', (e as Error).message);
  }

  try {
    const entendidoLink = page.locator('a:has-text("Entendi")').first();
    if (await entendidoLink.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('Modal de boas-vindas encontrado, fechando...');
      await entendidoLink.click();
      await page.waitForTimeout(1000);
      console.log('✅ Modal fechado');
    }
  } catch (e) {
    console.log('⚠️ Modal de boas-vindas não encontrado');
  }

  console.log('Navegando para "Ligação Nova"...');
  try {
    const acesseBtn = page.locator('a.coh-link.link-title[href="/estou-de-mudanca"]', {
      hasText: /Ligação\s*Nova/i
    }).first();
    if (await acesseBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log('✅ Botão "Acesse" encontrado, clicando...');
      await page.evaluate(() => {
        const alvo = Array.from(document.querySelectorAll('a.coh-link.link-title[href="/estou-de-mudanca"]'))
          .find((el) => /Ligação\s*Nova/i.test(el.textContent ?? ''));
        if (!alvo) {
          throw new Error('Link "Ligação Nova" não encontrado para clique via JavaScript');
        }
        (alvo as HTMLElement).click();
      });
      await page.waitForTimeout(1500);
      console.log('✅ Clicou em "Acesse"');
    } else {
      console.log('⚠️ Botão "Acesse" não está visível');
    }
  } catch (e) {
    console.log('⚠️ Erro ao clicar em "Acesse":', (e as Error).message);
  }

  await page.waitForURL(/estou-de-mudanca|agencia-virtual/, { timeout: 30000 }).catch(() => {
    console.log('⚠️ Redirecionamento em progresso');
  });
  await page.waitForTimeout(2000);
  console.log('✅ Navegou para página de Ligação Nova');

  try {
    const acceptCookiesBtn = page.getByRole('button', { name: /Aceitar todos os cookies|Accept All Cookies/i });
    if (await acceptCookiesBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('⚠️ Modal de cookies apareceu, aceitando...');
      await acceptCookiesBtn.click();
      await page.waitForTimeout(1500);
      console.log('✅ Cookies aceitos');
    } else {
      console.log('⚠️ Modal de cookies não apareceu');
    }
  } catch (e) {
    console.log('⚠️ Erro ao aceitar cookies iniciais:', (e as Error).message);
  }

  console.log('Clicando em "Pedir ligação"...');
  await page.waitForSelector('#pedir-ligacao', { timeout: 15000 });
  await page.locator('#pedir-ligacao').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.click('#pedir-ligacao', { force: true, timeout: 10000 });
  await page.waitForTimeout(3000);
  console.log('✅ Clicou em "Pedir ligação"');

  try {
    const continueBtn = page.getByText('Continuar sem entrar', { exact: false });
    if (await continueBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log('Modal "Antes de começar" encontrado, clicando em "Continuar sem entrar"...');
      await continueBtn.click();
      await page.waitForTimeout(2000);
      console.log('✅ Modal "Antes de começar" fechado');
    } else {
      console.log('⚠️ Modal "Continuar sem entrar" não encontrado');
    }
  } catch (e) {
    console.log('⚠️ Erro ao clicar em "Continuar sem entrar":', (e as Error).message);
  }

  const acceptBtn = page.getByRole('button', { name: /Aceitar|Accept/i });
  if (await acceptBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await acceptBtn.click();
    await page.waitForTimeout(1500);
  }

  console.log('1️⃣ Selecionando "Sim, está" para padrão de entrada');
  await page.getByRole('radio', { name: 'Sim, está', exact: true }).click();
  await page.waitForTimeout(700);

  process.loadEnvFile?.('.env');
  const tokenInvertexto = process.env.INVERTEXTO_TOKEN;
  if (!tokenInvertexto) {
    throw new Error('INVERTEXTO_TOKEN nao foi definido.');
  }

  const urlPessoa = new URL('https://api.invertexto.com/v1/faker');
  urlPessoa.searchParams.set('token', tokenInvertexto);
  urlPessoa.searchParams.set('fields', 'name,cpf');
  urlPessoa.searchParams.set('locale', 'pt_BR');

  const respostaPessoa = await fetch(urlPessoa);
  if (!respostaPessoa.ok) {
    throw new Error(`A API Invertexto retornou ${respostaPessoa.status}.`);
  }

  const dadosPessoa = await respostaPessoa.json();
  if (typeof dadosPessoa.name !== 'string' || typeof dadosPessoa.cpf !== 'string') {
    throw new Error('A API Invertexto retornou uma pessoa sem nome ou CPF.');
  }

  const pessoaGerada = { nome: dadosPessoa.name, cpf: dadosPessoa.cpf };
  await page.getByText('CPF ou CNPJ*', { exact: true }).click();
  const cpfField = page.locator('input.cpfl-webform-titular-validate-field.cpf-cnpj-mask.form-text:visible').first();
  await expect(cpfField).toBeVisible();
  await cpfField.fill(pessoaGerada.cpf);
  await page.click('body');

  console.log('CPF da pessoa gerada digitado com sucesso.');

  console.log(`Digitando Nome: ${pessoaGerada.nome}`);
  await page.waitForTimeout(2000);
  const nomeField = page.locator('#edit-cpfl-webform-titular-comp-nome-completo-razao-social');
  await nomeField.evaluate((element) => (element as HTMLElement).click());
  await expect(nomeField).toBeVisible();
  await nomeField.fill(pessoaGerada.nome);
  await page.click('body');
  await page.waitForTimeout(5000);
  console.log('Nome da pessoa gerada digitado com sucesso.');

  console.log('Digitando Celular: 11987654321');
  const celularField = page.locator('input[name*="celular"]').first();
  await celularField.evaluate((element) => (element as HTMLElement).click());
  await expect(celularField).toBeVisible();
  for (const char of '11987654321') {
    await celularField.type(char, { delay: 100 });
  }
  await page.waitForTimeout(1000);
  console.log('✅ Celular digitado');
});
