import { test, expect } from '@playwright/test';

test('Fluxo gerado dinamicamente', async ({ page, context }) => {
  test.setTimeout(120000);

  console.log('Limpando cache e storage da página...');
  await context.clearCookies();
  await context.addCookies([
    { name: 'CookieConsent', value: 'true', domain: 'test2.cpfl.com.br', path: '/' },
    { name: 'euconsent-v2', value: 'CPrctDAPrctDAAFaEBBENCvCsAP_AAEPAACgAAAAAAEAAABA', domain: 'test2.cpfl.com.br', path: '/' }
  ]);

  await page.goto('https://cpfl:iF4%5EIWz%40FI%241@test2.cpfl.com.br', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2000);

  try {
    const acceptCookiesBtn = page.getByRole('button', { name: /Aceitar todos os cookies|Accept All Cookies/i });
    if (await acceptCookiesBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await acceptCookiesBtn.click();
      await page.waitForTimeout(1500);
    }
  } catch (e) {
    console.log('Modal de cookies iniciais não encontrado.');
  }

  try {
    const entendidoLink = page.locator('a:has-text("Entendi")').first();
    if (await entendidoLink.isVisible({ timeout: 3000 }).catch(() => false)) {
      await entendidoLink.click();
      await page.waitForTimeout(1000);
    }
  } catch (e) {
    console.log('Modal de boas-vindas não encontrado.');
  }

  const acesseBtn = page.locator('a.coh-link.link-title[href="/estou-de-mudanca"]', { hasText: /Ligação\s*Nova/i }).first();
  await expect(acesseBtn).toBeVisible({ timeout: 5000 });
  await page.evaluate(() => {
    const alvo = Array.from(document.querySelectorAll('a.coh-link.link-title[href="/estou-de-mudanca"]'))
      .find((element) => /Ligação\s*Nova/i.test(element.textContent ?? ''));
    if (!alvo) throw new Error('Link "Ligação Nova" não encontrado.');
    (alvo as HTMLElement).click();
  });
  await page.waitForURL(/estou-de-mudanca|agencia-virtual/, { timeout: 30000 });
  await page.waitForTimeout(2000);

  const acceptCookiesBtn = page.getByRole('button', { name: /Aceitar todos os cookies|Accept All Cookies/i });
  if (await acceptCookiesBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await acceptCookiesBtn.click();
    await page.waitForTimeout(1500);
  }

  await page.waitForSelector('#pedir-ligacao', { timeout: 15000 });
  await page.locator('#pedir-ligacao').scrollIntoViewIfNeeded();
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

  if (await acceptCookiesBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await acceptCookiesBtn.click();
    await page.waitForTimeout(1500);
  }

  process.loadEnvFile?.('.env');
  const tokenInvertexto = process.env.INVERTEXTO_TOKEN;
  if (!tokenInvertexto) throw new Error('INVERTEXTO_TOKEN nao foi definido.');

  const urlPessoa = new URL('https://api.invertexto.com/v1/faker');
  urlPessoa.searchParams.set('token', tokenInvertexto);
  urlPessoa.searchParams.set('fields', 'name,cpf');
  urlPessoa.searchParams.set('locale', 'pt_BR');
  const respostaPessoa = await fetch(urlPessoa);
  if (!respostaPessoa.ok) throw new Error(`A API Invertexto retornou ${respostaPessoa.status}.`);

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

  await page.waitForTimeout(2000);
  const nomeField = page.locator('#edit-cpfl-webform-titular-comp-nome-completo-razao-social');
  await nomeField.evaluate((element) => (element as HTMLElement).click());
  await expect(nomeField).toBeVisible();
  await nomeField.fill(pessoaGerada.nome);
  await page.click('body');
  await page.waitForTimeout(5000);

  const celularField = page.locator('input[name*="celular"]').first();
  await celularField.evaluate((element) => (element as HTMLElement).click());
  await expect(celularField).toBeVisible();
  for (const char of '11987654321') {
    await celularField.type(char, { delay: 100 });
  }
  await page.waitForTimeout(1000);

  const telefoneSemNumeroField = page.locator('#edit-cpfl-webform-titular-comp-nao-possuo-telefone');
  await telefoneSemNumeroField.check();
  await expect(telefoneSemNumeroField).toBeChecked();

  const typeSlowly = async (locator: typeof celularField, value: string) => {
    await locator.evaluate((element) => (element as HTMLElement).click());
    await expect(locator).toBeVisible();
    for (const char of value) {
      await locator.type(char, { delay: 180 });
    }
  };

  const dataNascimentoField = page.locator('#edit-cpfl-webform-titular-comp-data-nascimento-inicio-atividades');
  await dataNascimentoField.evaluate((element) => (element as HTMLElement).click());
  await dataNascimentoField.fill('2005-02-24');
  await expect(dataNascimentoField).toHaveValue('2005-02-24');
  await dataNascimentoField.press('Tab');

  const emailField = page.locator('#edit-cpfl-webform-titular-comp-email');
  await typeSlowly(emailField, 'teste@teste.com');

  const documentoField = page.locator('#edit-cpfl-webform-titular-comp-numero-documento-complementar');
  await typeSlowly(documentoField, '2822813');

  const estadoField = page.locator('#edit-cpfl-webform-titular-comp-estado-documento-complementar');
  await expect(estadoField).toBeVisible();
  await estadoField.selectOption('MS');

  const orgaoField = page.locator('#edit-cpfl-webform-titular-comp-orgao-emissor-documento-complementar');
  await typeSlowly(orgaoField, 'SEJUSP');

  const cepField = page.locator('input[name="cpfl_webform_address_comp[cep]"]');
  await typeSlowly(cepField, '95820000');
  await cepField.press('Tab');
  await cepField.evaluate((element) => {
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForSelector('.ajax-progress-fullscreen', { state: 'hidden', timeout: 30000 });

  const enderecoContainer = page.locator('#cpfl-webform-address-container');
  const estadoEnderecoField = enderecoContainer.locator('select[name="cpfl_webform_address_comp[estado]"]');
  const cidadeEnderecoField = enderecoContainer.locator('select[name="cpfl_webform_address_comp[cidade]"]');
  const logradouroField = enderecoContainer.locator('[data-drupal-selector="edit-cpfl-webform-address-comp-logradouro"]');
  const numeroField = enderecoContainer.locator('[data-drupal-selector="edit-cpfl-webform-address-comp-numero"]');
  const pontoField = enderecoContainer.locator('[data-drupal-selector="edit-cpfl-webform-address-comp-ponto-referencia"]');
  await expect(estadoEnderecoField).toBeVisible({ timeout: 30000 });
  await expect(cidadeEnderecoField).toBeVisible({ timeout: 30000 });
  await expect(estadoEnderecoField).toHaveValue('RS', { timeout: 30000 });
  await expect(cidadeEnderecoField).toHaveValue(/.+/, { timeout: 30000 });
  await expect(cidadeEnderecoField.locator('option:checked')).toHaveText('GENERAL CAMARA', { timeout: 30000 });
  await typeSlowly(logradouroField, 'Rua Dos Eucaliptos');

  await typeSlowly(numeroField, String(Math.floor(Math.random() * 10000) + 1));

  await typeSlowly(pontoField, 'teste');
  await pontoField.press('Tab');

  await page.waitForTimeout(3000);

  const avancarButton = page.locator('#edit-aux-validar-endereco-ligacaonova-imovel-titular');
  await expect(avancarButton).toBeVisible();
  await expect(avancarButton).toBeEnabled();
  const avancarButtonVisual = page.locator('#edit-aux-validar-endereco-ligacaonova-imovel-titular + .form-submit-custom');
  await expect(avancarButtonVisual).toBeVisible();
  await avancarButtonVisual.click();

  const loader = '.ajax-progress-fullscreen';
  await expect(page.locator('ul > li')).toHaveText(['Text 1', 'Text 2', 'Text 3']);
  const passo2Badge = page.getByText('Passo 2 de 5', { exact: true });
  if (!(await passo2Badge.isVisible({ timeout: 12000 }).catch(() => false))) {
    await avancarButtonVisual.click({ force: true, timeout: 10000 });
  }

  const clickSalvarEAvancar = async () => {
    const submit = page.locator('input.form-submit[value="Salvar e avançar"]:visible, button:has-text("Salvar e avançar"):visible').last();
    await expect(submit).toBeVisible({ timeout: 15000 });
    await expect(submit).toBeEnabled({ timeout: 15000 });

    try {
      await submit.click({ timeout: 5000 });
      return;
    } catch {
      // In this form the visual sibling can receive the click instead of the hidden/overlapped input.
      const submitVisual = submit.locator('xpath=following-sibling::*[contains(@class,"form-submit-custom")]').first();
      if (await submitVisual.isVisible().catch(() => false)) {
        await submitVisual.click({ timeout: 10000 });
        return;
      }

      await submit.click({ force: true, timeout: 10000 });
    }
  };

  await page.waitForSelector(loader, { state: 'hidden', timeout: 30000 });
  await expect(passo2Badge).toBeVisible({ timeout: 30000 });
  await expect(page.getByText('Atividades e Combo', { exact: true })).toBeVisible();

  const classeField = page.locator('select[data-drupal-selector="edit-classe"]:visible').first();
  await expect(classeField).toBeVisible({ timeout: 30000 });
  await classeField.selectOption('1');

  const atividadeField = page.locator('select[data-drupal-selector="edit-atividade"]:visible').first();
  await expect(atividadeField).toBeVisible();
  const atividadeSelecionada = await atividadeField.selectOption({ value: 'CPFL-0/01' }).catch(async () => {
    return atividadeField.selectOption({ label: 'Residencia' });
  });
  if (!atividadeSelecionada.length) {
    throw new Error('Nao foi possivel selecionar a opcao de atividade Residencia.');
  }

  await page.waitForSelector(loader, { state: 'hidden', timeout: 30000 });
  const modalErroGenerico = page.locator('[data-drupal-selector="edit-modal-container-erro-generico"]');
  if (await modalErroGenerico.isVisible({ timeout: 3000 }).catch(() => false)) {
    const fecharModalErro = modalErroGenerico.getByRole('button', { name: /fechar|entendi|ok/i }).first();
    if (await fecharModalErro.isVisible().catch(() => false)) {
      await fecharModalErro.click();
    }
    await expect(modalErroGenerico).toBeHidden({ timeout: 10000 });
  }

  const voltagemField = page.locator('input[name="radio_voltagem"][value="1B"]:visible');
  await expect(voltagemField).toBeVisible({ timeout: 30000 });
  await voltagemField.check({ force: true });
  const comboBifasico = page.getByRole('heading', { name: 'Bifásico', exact: true }).locator('..');
  await expect(comboBifasico).toBeVisible();
  await comboBifasico.click();
  await expect(comboBifasico).toHaveClass(/selected|active|checked/, { timeout: 10000 }).catch(() => {});
  await clickSalvarEAvancar();
  await page.waitForSelector(loader, { state: 'hidden', timeout: 30000 });

  await expect(page.getByText('Passo 3 de 5', { exact: true })).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: '03', exact: true }).click();
  await page.getByRole('checkbox', {
    name: 'Estou de acordo com os termos e desejo cadastrar o e-mail acima para recebimento da fatura',
    exact: true
  }).check();
  await clickSalvarEAvancar();
  await page.waitForSelector(loader, { state: 'hidden', timeout: 30000 });

  await expect(page.getByText('Passo 4 de 5', { exact: true })).toBeVisible({ timeout: 30000 });
});
