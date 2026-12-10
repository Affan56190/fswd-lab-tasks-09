const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApplication } = require('../dist/main');
const { StoreService } = require('../dist/data/store.service');

let app;
let api;

before(async () => {
  process.env.FLOW_LOG = 'off';
  app = await createApplication();
  await app.init();
  app.get(StoreService).reset();
  api = request(app.getHttpServer());
});

after(async () => app.close());

test('middleware and interceptor attach timing data to successful responses', async () => {
  const response = await api.get('/api/products').expect(200);
  assert.match(response.headers['x-response-time'], /^\d+ms$/);
  assert.ok(response.body.data.length > 0);
});

test('admin guard runs before body validation', async () => {
  await api.post('/api/products').send({ name: '' }).expect(403);
  const denied = await api.post('/api/products').set('x-role', 'admin').send({ name: '' }).expect(400);
  assert.equal(denied.body.statusCode, 400);
  assert.equal(denied.body.path, '/api/products');
  assert.ok(denied.body.timestamp);
});

test('pipes validate IDs and whitelisted DTO fields', async () => {
  await api.get('/api/products/abc').expect(400);
  await api.post('/api/products').set('x-role', 'admin').send({
    name: 'USB Hub', category: 'Accessories', description: 'Seven-port hub.', price: 2500, stock: 5, extra: true,
  }).expect(400);
  const created = await api.post('/api/products').set('x-role', 'admin').send({
    name: 'USB Hub', category: 'Accessories', description: 'Seven-port hub.', price: 2500, stock: 5,
  }).expect(201);
  assert.equal(created.body.data.name, 'USB Hub');
});

test('checkout updates stock and cancellation restores it', async () => {
  const stock = (await api.get('/api/products/1')).body.data.stock;
  await api.post('/api/cart').send({ productId: 1, qty: 1 }).expect(201);
  const order = await api.post('/api/orders').send({ customer: 'Affan Khan', address: 'Campus Road' }).expect(201);
  await api.post(`/api/orders/${order.body.data.id}/cancel`).expect(201);
  assert.equal((await api.get('/api/products/1')).body.data.stock, stock);
});
