import { test, expect } from '@playwright/test';
import { carregarPessoasGeradas } from './fixtures/pessoas-geradas';

test('Fluxo gerado dinamicamente', async ({ page, context }) => {
  const pessoa = carregarPessoasGeradas()[0];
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
    console.log('⚠️ Erro ao aceitar cookies iniciais:', e.message);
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
  
  // Clica no botão "Acesse" usando a mesma estrutura de aceitar cookies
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
    console.log('⚠️ Erro ao clicar em "Acesse":', e.message);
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
    console.log('⚠️ Erro ao aceitar cookies iniciais:', e.message);
  }

  console.log('Clicando em "Pedir ligação"...');
  await page.waitForSelector('#pedir-ligacao', { timeout: 15000 });
  await page.locator('#pedir-ligacao').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  
  // Clica forçando (pode haver overlay)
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
    console.log('⚠️ Erro ao clicar em "Continuar sem entrar":', e.message);
  }

  try {
    const acceptBtn = page.getByRole('button', { name: /Aceitar|Accept/i });
    if (await acceptBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await acceptBtn.click();
      await page.waitForTimeout(1500);
    }
  } catch (e) {}
  
  console.log('1️⃣ Selecionando "Sim, está" para padrão de entrada');
  await page.getByRole('radio', { name: 'Sim, está', exact: true }).click();
  await page.waitForTimeout(700);

  console.log(`Digitando CPF: ${pessoa.cpf}`);
  const cpfField = page.locator('#edit-cpfl-webform-titular-comp-cpf-cnpj');
  for (const caractere of pessoa.cpf) {
    await cpfField.type(caractere, { delay: 150, timeout: 60000 });
  }
  await page.click('body');
  await page.waitForTimeout(1500);
  console.log('✅ CPF digitado com sucesso');

  console.log(`Digitando Nome: ${pessoa.nome}`);
  const nomeField = page.locator('#edit-cpfl-webform-titular-comp-nome-completo-razao-social');
  for (const caractere of pessoa.nome) {
    await nomeField.type(caractere, { delay: 120, timeout: 60000 });
  }
  await page.click('body');
  await page.waitForTimeout(5000);
  console.log('✅ Nome digitado com sucesso');

  console.log('Digitando Celular: 11987654321');
  const celularField = page.locator('input[name*="celular"]').first();
  for (let char of '11987654321') {
    await celularField.type(char, { delay: 100, timeout: 60000 });
  }
  await page.waitForTimeout(1000);
  console.log('✅ Celular digitado');
});
