import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validation pipe global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Discord Backend API')
    .setDescription(
      'API REST de una plataforma de comunicación inspirada en Discord. ' +
      'Gestiona Usuarios, Servidores (Guilds), Canales y Mensajes.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Registro y login de usuarios')
    .addTag('Users', 'Gestión de usuarios')
    .addTag('Servers', 'Gestión de servidores (Guilds)')
    .addTag('Channels', 'Gestión de canales')
    .addTag('Messages', 'Gestión de mensajes')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(3000);
  console.log('🚀 Discord Backend running on http://localhost:3000');
  console.log('📚 Swagger docs at http://localhost:3000/api/docs');
}

bootstrap();
