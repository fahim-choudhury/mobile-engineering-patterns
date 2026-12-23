// The backend for every sample project. No dependencies: `node samples/server/server.mjs`.
//
//   GET  /products            the catalogue
//   POST /orders              place an order (needs an Idempotency-Key header)
//   GET  /orders              orders received since the server started
//   POST /debug?delayMs=4000&failOrders=true&failProducts=true
//   POST /debug/reset         back to defaults, and forget all orders
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const products = [
	{ id: 1, name: 'Coffee beans', priceCents: 1250, emoji: '☕' },
	{ id: 2, name: 'Sourdough loaf', priceCents: 580, emoji: '🍞' },
	{ id: 3, name: 'Free-range eggs', priceCents: 420, emoji: '🥚' },
	{ id: 4, name: 'Avocado', priceCents: 175, emoji: '🥑' },
	{ id: 5, name: 'Dark chocolate', priceCents: 390, emoji: '🍫' },
	{ id: 6, name: 'Olive oil', priceCents: 1490, emoji: '🫒' },
];

// Slow enough that a double tap lands while the first order is still in flight.
const defaults = { delayMs: 1500, failOrders: false, failProducts: false };

export function createShopServer({ log = console.log, ...overrides } = {}) {
	const initial = { ...defaults, ...overrides };
	let settings = { ...initial };
	let orders = [];
	let byKey = new Map(); // Idempotency-Key -> order, so a repeated request creates nothing new

	const wait = () => new Promise((resolve) => setTimeout(resolve, settings.delayMs));

	const routes = {
		'GET /products': async () => {
			await wait();
			return settings.failProducts ? [503, { error: 'catalogue_unavailable' }] : [200, products];
		},

		'GET /orders': async () => [200, orders],

		'POST /orders': async (request) => {
			const key = request.headers['idempotency-key'];
			if (!key) return [400, { error: 'missing_idempotency_key' }];

			const lines = parseLines(await readBody(request));
			if (!lines) return [400, { error: 'invalid_order' }];

			// Decided before the delay, so two copies of one request cannot both create an order.
			let order = byKey.get(key);
			if (order) {
				log(`repeat   order #${order.id} (same idempotency key)`);
			} else if (settings.failOrders) {
				await wait();
				log('rejected order (failOrders is on)');
				return [503, { error: 'orders_unavailable' }];
			} else {
				// The server computes the total from its own prices and never trusts the client's.
				const totalCents = lines.reduce((sum, line) => {
					return sum + products.find((p) => p.id === line.productId).priceCents * line.quantity;
				}, 0);
				order = { id: orders.length + 1, lines, totalCents };
				orders.push(order);
				byKey.set(key, order);
				log(`created  order #${order.id}: ${lines.length} lines, ${totalCents} cents`);
			}
			await wait();
			return [201, order];
		},

		'POST /debug': async (_request, query) => {
			if (query.has('delayMs')) {
				const delayMs = Number(query.get('delayMs'));
				if (!Number.isFinite(delayMs) || delayMs < 0) return [400, { error: 'invalid_delay' }];
				settings.delayMs = delayMs;
			}
			for (const name of ['failOrders', 'failProducts']) {
				if (query.has(name)) settings[name] = query.get(name) === 'true';
			}
			log(`settings ${JSON.stringify(settings)}`);
			return [200, settings];
		},

		'POST /debug/reset': async () => {
			settings = { ...initial };
			orders = [];
			byKey = new Map();
			log('reset');
			return [200, settings];
		},
	};

	return createServer(async (request, response) => {
		const url = new URL(request.url, 'http://localhost');
		const route = routes[`${request.method} ${url.pathname}`];
		let status, body;
		try {
			[status, body] = route ? await route(request, url.searchParams) : [404, { error: 'not_found' }];
		} catch (error) {
			log(`error    ${error.message}`);
			[status, body] = [500, { error: 'internal' }];
		}
		response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
		response.end(JSON.stringify(body));
	});
}

async function readBody(request) {
	let text = '';
	for await (const chunk of request.setEncoding('utf8')) text += chunk;
	return text;
}

function parseLines(text) {
	let lines;
	try {
		lines = JSON.parse(text)?.lines;
	} catch {
		return null;
	}
	const valid = (line) =>
		products.some((p) => p.id === line?.productId) && Number.isInteger(line.quantity) && line.quantity > 0;
	if (!Array.isArray(lines) || lines.length === 0 || !lines.every(valid)) return null;
	return lines.map(({ productId, quantity }) => ({ productId, quantity }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const port = Number(process.env.PORT ?? 8787);
	// Loopback only: the samples have no authentication.
	createShopServer().listen(port, '127.0.0.1', () => {
		console.log(`Shop server on http://localhost:${port}`);
	});
}
