import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });

  it('/ (GET) - should return 404 on root', () => {
    return request(app.getHttpServer()).get('/').expect(404);
  });

  it('/auth/login (POST) - should return 401 with bad credentials', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'notexist@test.com', password: 'wrongpassword' })
      .expect(401);
  });

  afterAll(async () => {
    await app.close();
  });
});
