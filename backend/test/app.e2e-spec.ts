import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

interface LoginResponseBody {
  accessToken: string;
}

interface CurrentUserResponseBody {
  email: string;
}

describe('Auth flow (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('logs in and reads current user', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@ai20k.com', password: '123456' })
      .expect(201);

    const loginBody = loginResponse.body as LoginResponseBody;
    expect(loginBody.accessToken).toBeDefined();

    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginBody.accessToken}`)
      .expect(200)
      .expect((response) => {
        const currentUser = response.body as CurrentUserResponseBody;
        expect(currentUser.email).toBe('admin@ai20k.com');
      });
  });

  afterAll(async () => {
    await app.close();
  });
});
