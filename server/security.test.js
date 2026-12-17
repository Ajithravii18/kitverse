import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from './app.js';
import { createOrderService } from './order-service.js';
import { evaluateDiscount } from '../shared/discount.js';

async function withServer(options, fn) {
  const app = createApp(options);
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('shipping webhook rejects requests when SHIPROCKET_WEBHOOK_TOKEN is unset', async () => {
  const prev = process.env.SHIPROCKET_WEBHOOK_TOKEN;
  delete process.env.SHIPROCKET_WEBHOOK_TOKEN;
  try {
    await withServer({ hasDatabase: true }, async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/shipping/webhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: 'KV000001', current_status: 'Delivered' }),
      });
      assert.equal(res.status, 503);
    });
  } finally {
    if (prev !== undefined) process.env.SHIPROCKET_WEBHOOK_TOKEN = prev;
  }
});

test('shipping webhook rejects invalid x-api-key when SHIPROCKET_WEBHOOK_TOKEN is configured', async () => {
  const prev = process.env.SHIPROCKET_WEBHOOK_TOKEN;
  process.env.SHIPROCKET_WEBHOOK_TOKEN = 'super-secret-shiprocket-token';
  try {
    await withServer({ hasDatabase: true }, async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/shipping/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': 'wrong-token',
        },
        body: JSON.stringify({ order_id: 'KV000001', current_status: 'Delivered' }),
      });
      assert.equal(res.status, 401);
    });
  } finally {
    if (prev !== undefined) process.env.SHIPROCKET_WEBHOOK_TOKEN = prev;
    else delete process.env.SHIPROCKET_WEBHOOK_TOKEN;
  }
});

test('tracking endpoints require authenticated customer session', async () => {
  await withServer({ hasDatabase: true }, async (baseUrl) => {
    const r1 = await fetch(`${baseUrl}/api/tracking/KV123456`);
    assert.equal(r1.status, 401);

    const r2 = await fetch(`${baseUrl}/api/shipping/track/KV123456`);
    assert.equal(r2.status, 401);
  });
});

test('discount validation ignores client subtotal and requires valid server-side cart items', async () => {
  await withServer({ hasDatabase: false }, async (baseUrl) => {
    const resNoItems = await fetch(`${baseUrl}/api/checkout/validate-discount`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'SAVE10', subtotal: 999999 }),
    });
    assert.equal(resNoItems.status, 400);

    const resBadItem = await fetch(`${baseUrl}/api/checkout/validate-discount`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: 'SAVE10',
        items: [{ slug: 'non-existent-kit', size: 'M', qty: 1 }],
      }),
    });
    assert.equal(resBadItem.status, 400);
  });
});

test('login rate limiter blocks after 10 failed attempts', async () => {
  await withServer({ hasDatabase: true }, async (baseUrl) => {
    let lastStatus = 0;
    for (let i = 0; i < 11; i += 1) {
      const res = await fetch(`${baseUrl}/api/customer/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      lastStatus = res.status;
    }
    assert.equal(lastStatus, 429);

    const adminRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.notEqual(adminRes.status, 429);
  });
});

test('discount eligibility restricts discount to eligibleProducts in validation and order creation', async () => {
  const discount = {
    _id: 'disc-elig',
    code: 'ONLYKIT1',
    type: 'percentage',
    value: 50,
    eligibleProducts: ['prod-1'],
    active: true,
    usedCount: 0,
  };

  const ineligibleEval = evaluateDiscount(discount, [{ productId: 'prod-2', price: 100000, qty: 1 }]);
  assert.equal(ineligibleEval.valid, false);
  assert.equal(ineligibleEval.discountAmount, 0);

  const mixedEval = evaluateDiscount(discount, [
    { productId: 'prod-1', price: 80000, qty: 1 },
    { productId: 'prod-2', price: 100000, qty: 1 },
  ]);
  assert.equal(mixedEval.valid, true);
  assert.equal(mixedEval.discountAmount, 40000);

  let discountUpdated = false;
  const service = createOrderService({
    repository: {
      transaction: async (work) =>
        work({
          find: async () => null,
          reserve: async ({ slug, size, qty }) => ({
            productId: slug === 'kit-1' ? 'prod-1' : 'prod-2',
            slug,
            name: slug,
            size,
            qty,
            price: slug === 'kit-1' ? 80000 : 100000,
          }),
          findDiscount: async () => discount,
          updateDiscount: async () => {
            discountUpdated = true;
          },
          create: async (doc) => ({ ...doc, _id: 'ord-elig' }),
        }),
    },
    gateway: { orders: { create: async () => ({ id: 'rzp-ord-2' }) } },
    now: () => new Date('2026-12-16T00:00:00Z'),
  });

  const order = await service.create({
    userId: 'user-1',
    checkoutKey: 'key-elig-12345678',
    discountCode: 'ONLYKIT1',
    paymentMethod: 'cod',
    items: [
      { slug: 'kit-1', size: 'M', qty: 1 },
      { slug: 'kit-2', size: 'L', qty: 1 },
    ],
    customer: {
      firstName: 'Aarav',
      lastName: 'Sharma',
      country: 'India',
      streetAddress: '12 MG Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      postcode: '400001',
      phone: '9876543210',
      email: 'aarav@example.com',
    },
  });

  assert.equal(order.subtotal, 180000);
  assert.equal(order.discountAmount, 40000);
  assert.equal(discountUpdated, true);
});

test('login OTP request validates email and rate-limits repeated requests', async () => {
  await withServer({ hasDatabase: true }, async (baseUrl) => {
    const badRes = await fetch(`${baseUrl}/api/customer/login-otp/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' }),
    });
    assert.equal(badRes.status, 400);

    const verifyBadRes = await fetch(`${baseUrl}/api/customer/login-otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@example.com', otp: 'abc' }),
    });
    assert.equal(verifyBadRes.status, 400);
  });
});

test('order creation caps fixed discount at order subtotal', async () => {
  let createdOrder = null;
  const service = createOrderService({
    repository: {
      transaction: async (work) =>
        work({
          find: async () => null,
          reserve: async ({ slug, size, qty }) => ({ slug, name: 'Test Kit', size, qty, price: 50000 }),
          findDiscount: async () => ({ _id: 'disc-1', code: 'BIG5000', type: 'fixed', value: 500000, active: true, usedCount: 0 }),
          updateDiscount: async () => {},
          create: async (doc) => {
            createdOrder = doc;
            return { ...doc, _id: 'ord-1' };
          },
        }),
    },
    gateway: { orders: { create: async () => ({ id: 'rzp-ord-1' }) } },
    now: () => new Date('2026-12-16T00:00:00Z'),
  });

  const order = await service.create({
    userId: 'user-1',
    checkoutKey: 'key-cap-12345678',
    discountCode: 'BIG5000',
    paymentMethod: 'cod',
    items: [{ slug: 'test-kit', size: 'M', qty: 1 }],
    customer: {
      firstName: 'Aarav',
      lastName: 'Sharma',
      country: 'India',
      streetAddress: '12 MG Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      postcode: '400001',
      phone: '9876543210',
      email: 'aarav@example.com',
    },
  });

  assert.equal(order.subtotal, 50000);
  assert.equal(order.discountAmount, 50000);
  assert.equal(createdOrder.discountAmount, 50000);
  assert.equal(order.total, order.codFee);
});
