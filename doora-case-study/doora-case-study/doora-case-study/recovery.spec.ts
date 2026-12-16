import { test as base, expect } from 'playwright/test';
import { createLab } from './lab.cjs';

const test = base.extend<{ lab: { url: string; expire: () => void } }>({
  lab: async ({}, use) => {
    let time = 1_000;
    const server = createLab({ now: () => time });
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw Error('Missing port');
    try {
      await use({
        url: 'http://127.0.0.1:' + address.port + '/booking/recover',
        expire: () => { time += 60_000; }
      });
    } finally {
      server.closeAllConnections();
      await new Promise<void>(resolve => server.close(() => resolve()));
    }
  }
});

const headers = (user: string, key: string) => ({
  'x-demo-user': user, 'idempotency-key': key
});

test('only the booking owner can recover', async ({ request, lab }) => {
  const result = await request.post(lab.url, { headers: headers('other-user', 'retry-1') });
  expect(result.status()).toBe(403);
  const owner = await request.post(lab.url, { headers: headers('customer-1', 'retry-1') });
  expect(owner.status()).toBe(201);
  expect((await owner.json()).state).toBe('confirmed');
});

test('retry returns the original confirmation', async ({ request, lab }) => {
  const responses = await Promise.all([1, 2, 3].map(() =>
    request.post(lab.url, { headers: headers('customer-1', 'retry-1') })
  ));
  expect(responses.map(r => r.status()).sort()).toEqual([200, 200, 201]);
  const bodies = await Promise.all(responses.map(r => r.json()));
  expect(bodies).toEqual(Array(3).fill(bodies[0]));
});

test('an expired booking releases its slot', async ({ request, lab }) => {
  lab.expire();
  const response = await request.post(lab.url, { headers: headers('customer-1', 'retry-1') });
  expect(response.status()).toBe(410);
  expect(await response.json()).toEqual({ error: 'Expired', slotReleased: true });
});

test('different concurrent requests cannot confirm twice', async ({ request, lab }) => {
  const responses = await Promise.all(['a', 'b'].map(key =>
    request.post(lab.url, { headers: headers('customer-1', key) })
  ));
  expect(responses.map(r => r.status()).sort()).toEqual([201, 409]);
});

test('missing request key is rejected', async ({ request, lab }) => {
  const response = await request.post(lab.url, { headers: { 'x-demo-user': 'customer-1' } });
  expect(response.status()).toBe(400);
});
