import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, VersioningType } from '@nestjs/common';
import { WsAdapter } from '@nestjs/platform-ws';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Queuely API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });
    app.useWebSocketAdapter(new WsAdapter(app));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/v1/metrics (GET) without auth should return 401', () => {
    return request(app.getHttpServer())
      .get('/api/v1/metrics')
      .expect(401);
  });

  it('/api/v1/metrics (GET) with auth should return 200 and metrics summary', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/metrics')
      .set('x-api-key', 'queuely-dev-secret')
      .expect(200);

    expect(res.body).toHaveProperty('jobs');
    expect(res.body).toHaveProperty('queue');
    expect(res.body).toHaveProperty('workers');
    expect(res.body).toHaveProperty('dlq');
    expect(res.body.workers).toHaveProperty('concurrency');
    expect(res.body.workers).toHaveProperty('workers');
  });

  it('/api/v1/jobs (GET) with auth should return 200 and jobs list', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/jobs')
      .set('x-api-key', 'queuely-dev-secret')
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
  });

  it('/api/v1/jobs (POST) should create a new job and return 201', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/jobs')
      .set('x-api-key', 'queuely-dev-secret')
      .send({
        type: 'send_email',
        priority: 'high',
        payload: { to: 'e2e@example.com', subject: 'E2E Test' },
        maxRetries: 2,
      })
      .expect(201);

    expect(res.body).toHaveProperty('id');
    expect(res.body.type).toBe('send_email');
    expect(res.body.priority).toBe('high');
  });

  it('/api/v1/dlq (GET) with auth should return 200 and dlq array', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/dlq')
      .set('x-api-key', 'queuely-dev-secret')
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
  });
});
