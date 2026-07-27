import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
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

  // Swagger — disponible en /api-docs
  const config = new DocumentBuilder()
    .setTitle('Sistema de Gestión Clínica/Hospitalaria')
    .setDescription(
      'API REST del backend hospitalario. Cubre los bounded contexts de ' +
      'Pacientes, Médicos, Agenda (Citas), Historia Clínica (Event Sourcing), ' +
      'Facturación y Farmacia.',
    )
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

