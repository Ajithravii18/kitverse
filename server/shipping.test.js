import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from './app.js';

async function withServer(fn) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('shipping serviceability validates pincodes and returns standard & express rates', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/shipping/serviceability?postcode=682001&subtotal=129900`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.serviceable, true);
    assert.equal(body.options.length, 2);
    assert.equal(body.options[0].id, 'standard');
    assert.equal(body.options[1].id, 'express');
    assert.equal(body.options[1].fee, 24900);
  });
});

test('shipping serviceability grants free standard shipping at or above 1500 INR', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/shipping/serviceability?postcode=400001&subtotal=150000`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.options[0].fee, 0);
  });
});

test('shipping serviceability rejects invalid pincodes', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/shipping/serviceability?postcode=000000`);
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.serviceable, false);
  });
});
