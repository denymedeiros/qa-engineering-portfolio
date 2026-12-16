import { test as base, expect } from 'playwright/test';
import { boxOffice } from './server.cjs';

const test = base.extend<{ office: string }>({
  office: async ({}, use) => {
    const server = boxOffice();
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw Error('Missing port');
    try {
      await use('http://127.0.0.1:' + address.port);
    } finally {
      server.closeAllConnections();
      await new Promise<void>(resolve => server.close(() => resolve()));
    }
  }
});
test.use({ launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } });

const order = (key: string) => ({ headers: { 'Idempotency-Key': key } });

test('API | missing key does not consume inventory', async ({ request, office }) => {
  const url = office + '/tickets';
  expect((await request.post(url)).status()).toBe(400);
  expect(await (await request.get(url)).json()).toEqual({ remaining: 1 });
});

test('API | simultaneous buyers get one winner', async ({ request, office }) => {
  const url = office + '/tickets';
  const responses = await Promise.all(
    Array.from({ length: 12 }, (_, i) => request.post(url, order('buyer-' + i)))
  );
  const codes = responses.map(r => r.status());
  expect(codes.filter(s => s === 201)).toHaveLength(1);
  expect(codes.filter(s => s === 409)).toHaveLength(11);
  expect(await (await request.get(url)).json()).toEqual({ remaining: 0 });
});

test('API | concurrent retries share a single receipt', async ({ request, office }) => {
  const attempts = await Promise.all([1, 2, 3].map(() =>
    request.post(office + '/tickets', order('one-order'))));
  expect(attempts.map(r => r.status()).sort()).toEqual([200, 200, 201]);
  const receipts = await Promise.all(attempts.map(r => r.json()));
  expect(receipts[0].receipt).toBeTruthy();
  expect(receipts).toEqual(Array(3).fill(receipts[0]));
});

test('UI | stale availability ends in sold out', async ({ page, request, office }) => {
  await page.goto(office);
  expect((await request.post(office + '/tickets', order('another-buyer'))).status()).toBe(201);
  await page.getByRole('button', { name: 'Reserve seat A12' }).click();
  await expect(page.getByRole('status')).toHaveText('Someone else reserved A12.');
  await expect(page.getByRole('button', { name: 'Sold out' })).toBeDisabled();
});

test('UI | double click sends one order', async ({ page, office }) => {
  let orders = 0;
  page.on('request', r => { if (r.method() === 'POST') orders++; });
  await page.goto(office);
  await page.getByRole('button').dblclick();
  await expect(page.getByRole('status')).toHaveText('Seat A12 confirmed.');
  await expect(page.getByRole('button')).toBeDisabled();
  expect(orders).toBe(1);
});

test('UI | lost confirmation survives reload on mobile', async ({ page, office }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let original = '';
  await page.route('**/tickets', async route => {
    // Commit on the server, then drop the response before the browser sees it.
    const committed = await route.fetch();
    expect(committed.status()).toBe(201);
    original = (await committed.json()).receipt;
    await route.abort('failed');
  }, { times: 1 });
  await page.goto(office);
  await page.getByRole('button').click();
  await expect(page.getByRole('button', { name: 'Retry' })).toBeEnabled();
  await page.reload();
  const confirmation = page.waitForResponse(office + '/tickets');
  await page.getByRole('button').click();
  const replay = await confirmation;
  expect(replay.status()).toBe(200);
  expect(original).toBeTruthy();
  expect((await replay.json()).receipt).toBe(original);
  await expect(page.getByRole('status')).toHaveText('Seat A12 confirmed.');
});
