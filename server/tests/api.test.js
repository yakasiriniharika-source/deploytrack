const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => { await mongoose.disconnect(); await mongod.stop(); });
afterEach(async () => { await mongoose.connection.dropDatabase(); });

const dep = { service: 'auth-api', version: 'v1.2.0', environment: 'production' };

describe('Deployments', () => {
  test('creates with defaults and lists', async () => {
    const res = await request(app).post('/api/deployments').send(dep);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('success');
    const list = await request(app).get('/api/deployments');
    expect(list.body).toHaveLength(1);
  });

  test('rejects invalid input with field errors', async () => {
    const res = await request(app).post('/api/deployments').send({ service: '', environment: 'moon' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['service', 'version', 'environment']));
  });

  test('filters by environment', async () => {
    await request(app).post('/api/deployments').send(dep);
    await request(app).post('/api/deployments').send({ ...dep, environment: 'dev' });
    const res = await request(app).get('/api/deployments?environment=dev');
    expect(res.body).toHaveLength(1);
  });

  test('updates, 404s on missing, 400s on bad id', async () => {
    const { body } = await request(app).post('/api/deployments').send(dep);
    const up = await request(app).put(`/api/deployments/${body._id}`).send({ status: 'failed' });
    expect(up.body.status).toBe('failed');
    expect((await request(app).put(`/api/deployments/${new mongoose.Types.ObjectId()}`).send({ status: 'failed' })).status).toBe(404);
    expect((await request(app).delete('/api/deployments/abc')).status).toBe(400);
  });
});

describe('Incidents', () => {
  test('links to a deployment and returns stats', async () => {
    const { body: d } = await request(app).post('/api/deployments').send(dep);
    const res = await request(app).post('/api/incidents').send({ title: '5xx spike', severity: 'high', deployment: d._id });
    expect(res.status).toBe(201);
    const stats = await request(app).get('/api/incidents/stats');
    expect(stats.body.incidentsByStatus.open).toBe(1);
  });

  test('rejects a link to a non-existent deployment', async () => {
    const res = await request(app).post('/api/incidents').send({ title: 'x', severity: 'low', deployment: new mongoose.Types.ObjectId() });
    expect(res.status).toBe(400);
  });

  test('deleting a deployment unlinks its incidents', async () => {
    const { body: d } = await request(app).post('/api/deployments').send(dep);
    const { body: inc } = await request(app).post('/api/incidents').send({ title: 'x', severity: 'low', deployment: d._id });
    await request(app).delete(`/api/deployments/${d._id}`);
    const list = await request(app).get('/api/incidents');
    expect(list.body.find((i) => i._id === inc._id).deployment).toBeNull();
  });
});
