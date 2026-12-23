import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { createShopServer } from './server.mjs';

const server = createShopServer({ delayMs: 5, log: () => {} });
let base;

before(async () => {
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());
beforeEach(() => fetch(`${base}/debug/reset`, { method: 'POST' }));

const place = (key, body = { lines: [{ productId: 1, quantity: 2 }] }) =>
	fetch(`${base}/orders`, {
		method: 'POST',
		headers: key ? { 'Idempotency-Key': key } : {},
		body: typeof body === 'string' ? body : JSON.stringify(body),
	});
const orders = async () => (await fetch(`${base}/orders`)).json();

test('lists products', async () => {
	const products = await (await fetch(`${base}/products`)).json();
	assert.equal(products.length, 6);
	assert.deepEqual(Object.keys(products[0]), ['id', 'name', 'priceCents', 'emoji']);
});

test('computes the total from its own prices', async () => {
	const response = await place('a');
	assert.equal(response.status, 201);
	assert.equal((await response.json()).totalCents, 2500);
});

test('a repeated key returns the first order, even when both arrive together', async () => {
	const responses = await Promise.all([place('same'), place('same')]);
	const ids = await Promise.all(responses.map(async (r) => (await r.json()).id));
	assert.deepEqual(ids, [1, 1]);
	assert.equal((await orders()).length, 1);
});

test('different keys create different orders', async () => {
	await Promise.all([place('one'), place('two')]);
	assert.equal((await orders()).length, 2);
});

test('rejects a missing key and malformed orders', async () => {
	assert.equal((await place(null)).status, 400);
	for (const body of ['not json', 'null', {}, { lines: [] }, { lines: [{ productId: 99, quantity: 1 }] }, { lines: [{ productId: 1, quantity: 0 }] }]) {
		assert.equal((await place('bad', body)).status, 400);
	}
	assert.equal((await orders()).length, 0);
});

test('debug switches make requests fail, and a failed order can be retried with its key', async () => {
	await fetch(`${base}/debug?failOrders=true&failProducts=true`, { method: 'POST' });
	assert.equal((await fetch(`${base}/products`)).status, 503);
	assert.equal((await place('retry')).status, 503);
	await fetch(`${base}/debug?failOrders=false`, { method: 'POST' });
	assert.equal((await place('retry')).status, 201);
});

test('unknown routes return 404', async () => {
	assert.equal((await fetch(`${base}/nope`)).status, 404);
});
