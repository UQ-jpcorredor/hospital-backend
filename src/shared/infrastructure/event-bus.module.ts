import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';

/**
 * Módulo compartido que configura el bus de eventos in-process.
 * Usa EventEmitter2 de @nestjs/event-emitter como implementación concreta.
 * Todos los bounded contexts que emitan o escuchen eventos de dominio
 * deben importar este módulo (o recibir el EventEmitter2 inyectado).
 *
 * Se elige EventEmitter2 sobre @nestjs/cqrs porque el alcance del proyecto
 * es un monolito modular; no se necesita la infraestructura completa de CQRS
 * (sagas, command/query buses) para el nivel de complejidad requerido.
 */
@Module({
  imports: [
    EventEmitterModule.forRoot({
      // Permite comodines en los patrones de eventos (ej. 'paciente.*')
      wildcard: true,
      delimiter: '.',
    }),
  ],
  exports: [EventEmitterModule],
})
export class EventBusModule {}
