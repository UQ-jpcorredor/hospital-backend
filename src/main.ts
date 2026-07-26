import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ValidationPipe global: valida todos los DTOs automáticamente.
  // whitelist: elimina propiedades no decoradas del body.
  // forbidNonWhitelisted: lanza 400 si llegan propiedades no permitidas.
  // transform: convierte tipos primitivos automáticamente (ej. string → Date).
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
