import { fetchProducts } from './shopApi';

const coffee = { id: 1, name: 'Coffee beans', priceCents: 1250, emoji: '☕' };

afterEach(() => jest.restoreAllMocks());

test('loads the catalogue', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify([coffee])));
  await expect(fetchProducts()).resolves.toEqual([coffee]);
});

test('rejects when the server refuses', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 503 }));
  await expect(fetchProducts()).rejects.toThrow('Server answered 503');
});
