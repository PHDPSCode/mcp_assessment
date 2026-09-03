import { test, expect } from '@playwright/test';

test.setTimeout(180000); // 3 minutos de timeout

test('Automação CPFL - Fluxo Completo de Ligação Nova', async ({ page, context }) => {
  // Passo 1: Limpa cache e storage para forçar novo login
  console.log('Limpando cache e storage da página...');
  await context.clearCookies();
  
  // Passo 2: Adiciona cookies de consentimento antes de qualquer navegação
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

  // Passo 3: Acessa a URL base (com autenticação HTTP básica)
  console.log('Acessando URL base da CPFL...');
  await page.goto('https://cpfl:iF4%5EIWz%40FI%241@test2.cpfl.com.br', {
    waitUntil: 'load',
    timeout: 60000
  });
  
  await page.waitForTimeout(2000);
  console.log('✅ URL base carregada');

  // Passo 4: Aceita modal de cookies se aparecer (ANTES de qualquer outra ação)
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

  // Passo 5: Fecha modal informativo "Seu código na conta de luz mudou" se aparecer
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

  // Passo 6: Clica no botão "Acesse" para iniciar ligação nova (único caminho)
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

  // Passo 7: Clica em "Pedir ligação"
  console.log('Clicando em "Pedir ligação"...');
  await page.waitForSelector('#pedir-ligacao', { timeout: 15000 });
  await page.locator('#pedir-ligacao').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  
  // Clica forçando (pode haver overlay)
  await page.click('#pedir-ligacao', { force: true, timeout: 10000 });
  await page.waitForTimeout(3000);
  console.log('✅ Clicou em "Pedir ligação"');

  // Passo 8: Aguarda navegação para página de ligação nova

  // Passo 09: Clica em "Continuar sem entrar" se o modal aparecer (MESMA ESTRUTURA)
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

  // Passo 10: Validação final - confirma chegada na página de ligação nova
  console.log('Validando página de ligação nova...');
  const imovelTitularElement = page.locator('text=Imóvel e titular').first();
  await expect(imovelTitularElement).toBeVisible({ timeout: 15000 });
  console.log('✅ Elemento "Imóvel e titular" visível');
  
  // Valida que está no Passo 1 de 5
  const passoElement = page.locator('text=Passo 1').first();
  await expect(passoElement).toBeVisible({ timeout: 10000 });
  console.log('✅ Elemento "Passo 1" visível');
  
  console.log('🎉 Teste completado com sucesso! Fluxo completo de ligação nova realizado.');
});
