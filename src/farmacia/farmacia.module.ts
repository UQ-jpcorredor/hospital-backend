import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DispensacionOrmEntity } from './infrastructure/persistence/dispensacion-orm.entity';
import { TypeOrmDispensacionRepository } from './infrastructure/persistence/typeorm-dispensacion.repository';
import { DISPENSACION_REPOSITORY } from './domain/ports/dispensacion-repository.port';
import { RegistrarDispensacionUseCase } from './application/registrar-dispensacion.use-case';
import { ListarDispensacionesUseCase } from './application/listar-dispensaciones.use-case';
import { RegistrarDispensacionAlRecibirRecetaListener } from './infrastructure/listeners/registrar-dispensacion-al-recibir-receta.listener';
import { DispensacionesController } from './infrastructure/http/dispensaciones.controller';

/**
 * Módulo NestJS: FarmaciaModule (alcance mínimo)
 *
 * Wiring:
 * - TypeORM con DispensacionOrmEntity
 * - Token DISPENSACION_REPOSITORY → TypeOrmDispensacionRepository
 * - 2 casos de uso
 * - Listener cross-BC: reacciona a EntradaClinicaAgregada de Historia Clínica
 * - Controlador de solo lectura
 *
 * No incluye inventario ni stock — fuera del alcance acordado.
 */
@Module({
  imports: [TypeOrmModule.forFeature([DispensacionOrmEntity])],
  providers: [
    { provide: DISPENSACION_REPOSITORY, useClass: TypeOrmDispensacionRepository },
    RegistrarDispensacionUseCase,
    ListarDispensacionesUseCase,
    // Listener cross-BC: reacciona a EntradaClinicaAgregada con receta
    RegistrarDispensacionAlRecibirRecetaListener,
  ],
  controllers: [DispensacionesController],
})
export class FarmaciaModule {}
