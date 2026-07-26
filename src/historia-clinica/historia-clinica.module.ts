import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventoHistoriaClinicaOrmEntity } from './infrastructure/persistence/evento-historia-clinica-orm.entity';
import { TypeOrmHistoriaClinicaEventStore } from './infrastructure/persistence/typeorm-historia-clinica-event-store';
import { HISTORIA_CLINICA_EVENT_STORE } from './domain/ports/historia-clinica-event-store.port';
import { AbrirHistoriaClinicaUseCase } from './application/abrir-historia-clinica.use-case';
import { AgregarEntradaClinicaUseCase } from './application/agregar-entrada-clinica.use-case';
import { ConsultarHistoriaClinicaUseCase } from './application/consultar-historia-clinica.use-case';
import { HistoriaClinicaController } from './infrastructure/http/historia-clinica.controller';

/**
 * Módulo NestJS: HistoriaClinicaModule
 *
 * Wiring del bounded context Historia Clínica (Event Sourcing):
 * - TypeORM con EventoHistoriaClinicaOrmEntity (tabla de eventos, no de estado)
 * - Token HISTORIA_CLINICA_EVENT_STORE → TypeOrmHistoriaClinicaEventStore
 * - 3 casos de uso
 * - HistoriaClinicaController
 */
@Module({
  imports: [TypeOrmModule.forFeature([EventoHistoriaClinicaOrmEntity])],
  providers: [
    {
      provide: HISTORIA_CLINICA_EVENT_STORE,
      useClass: TypeOrmHistoriaClinicaEventStore,
    },
    AbrirHistoriaClinicaUseCase,
    AgregarEntradaClinicaUseCase,
    ConsultarHistoriaClinicaUseCase,
  ],
  controllers: [HistoriaClinicaController],
})
export class HistoriaClinicaModule {}
