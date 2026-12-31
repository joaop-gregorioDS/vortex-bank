import { Page, expect, test } from '@playwright/test';

/** Junta erros de página e violações de CSP para cada teste cobrar no fim. */
function watch(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /Content Security Policy|NG0\d+/.test(message.text()))
      errors.push(message.text());
  });
  return errors;
}

async function enter(page: Page) {
  await page.goto('/entrar');
  await page.getByRole('button', { name: /Ana Ribeiro/ }).click();
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible();
}

const sider = (page: Page) => page.getByRole('navigation', { name: 'Conta' });

test('área logada exige sessão', async ({ page }) => {
  await page.goto('/app/extrato');
  await expect(page).toHaveURL(/\/entrar$/);
});

test('entra, mantém a sessão ao recarregar, percorre as áreas e sai', async ({ page }) => {
  const errors = watch(page);
  await enter(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible();

  await page.getByRole('button', { name: 'Ocultar' }).click();
  await expect(page.getByText('R$ •••••').first()).toBeVisible();

  const areas: [string, string][] = [
    ['Central Pix', 'Central Pix'],
    ['Extrato', 'Extrato'],
    ['Central de Pagamentos', 'Central de Pagamentos'],
    ['Central de Cartões', 'Gestão de cartões'],
    ['Vortex Invest', 'Vortex Invest'],
    ['Meu perfil e ajustes', 'Ana Ribeiro Titular'],
  ];
  for (const [link, heading] of areas) {
    await sider(page).getByRole('link', { name: link }).click();
    await expect(page.getByRole('heading', { name: heading, level: 2 })).toBeVisible();
  }

  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page.getByRole('heading', { name: /ambiente bancário completo/ })).toBeVisible();
  await page.goto('/app');
  await expect(page).toHaveURL(/\/entrar$/);
  expect(errors).toEqual([]);
});

test('envia Pix, abre o comprovante e salva o extrato em PDF', async ({ page }) => {
  const errors = watch(page);
  await enter(page);
  await sider(page).getByRole('link', { name: 'Central Pix' }).click();
  await page.getByRole('link', { name: /Fazer um Pix/ }).click();
  await expect(page.getByText('Bruno Lima')).toBeVisible();
  await page.getByLabel('Valor da transferência').fill('1,25');
  await page.getByRole('button', { name: 'Confirmar e transferir Pix' }).click();
  await expect(page.getByText(/^PIX enviado\./)).toBeVisible();

  await sider(page).getByRole('link', { name: 'Extrato' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Salvar PDF' }).click();
  expect((await download).suggestedFilename()).toMatch(/^extrato-vortex-\d+\.pdf$/);

  await page
    .getByRole('link', { name: /Pix · enviado/ })
    .first()
    .click();
  await expect(page.getByText('Liquidado no ledger')).toBeVisible();
  expect(errors).toEqual([]);
});

test('lança compra no débito e mostra o CVV sob demanda', async ({ page }) => {
  const errors = watch(page);
  await enter(page);
  await sider(page).getByRole('link', { name: 'Central de Cartões' }).click();
  await expect(page.getByText('CVV oculto')).toBeVisible();
  await page.getByRole('button', { name: 'Ver dados e CVV' }).click();
  await expect(page.getByText(/^CVV \d{3}$/)).toBeVisible();
  await page.getByLabel('Valor').fill('2,00');
  await page.getByRole('button', { name: 'Lançar compra' }).click();
  await expect(page.getByText('Compra lançada no ledger.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('cadastro valida os campos e cria uma conta', async ({ page }) => {
  const errors = watch(page);
  await page.goto('/cadastro');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByText('Informe o nome completo.')).toBeVisible();

  const cpf = randomCpf();
  await page.getByLabel('Nome').fill('Teste Local');
  await page.getByLabel('E-mail').fill(`teste.${cpf}@vortexbank.demo`);
  await page.getByLabel('CPF').fill(cpf);
  await page.getByLabel('Senha').fill('Teste-local-2026');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByRole('heading', { name: 'Olá, Teste' })).toBeVisible();
  await expect(page.getByText('R$ 2.500,00').first()).toBeVisible();
  expect(errors).toEqual([]);
});

function randomCpf() {
  const digits = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  for (const size of [10, 11]) {
    const sum = digits.reduce((total, digit, index) => total + digit * (size - index), 0);
    digits.push(((sum * 10) % 11) % 10);
  }
  return digits.join('');
}
