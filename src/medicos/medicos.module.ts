import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicoOrmEntity } from './infrastructure/persistence/medico-orm.entity';
import { TypeOrmMedicoRepository } from './infrastructure/persistence/typeorm-medico.repository';
import { MEDICO_REPOSITORY } from './domain/ports/medico-repository.port';
import { RegistrarMedicoUseCase } from './application/registrar-medico.use-case';
import { BuscarMedicoUseCase } from './application/buscar-medico.use-case';
import { ListarMedicosUseCase } from './application/listar-medicos.use-case';
import { MedicosController } from './infrastructure/http/medicos.controller';

/**
 * Módulo NestJS: MedicosModule
 *
 * Registra y conecta todos los componentes del bounded context Médicos:
 * - Entidad TypeORM para acceso a tabla 'medicos'
 * - Token MEDICO_REPOSITORY → implementación TypeOrmMedicoRepository
 * - Casos de uso (RegistrarMedico, BuscarMedico, ListarMedicos)
 * - Controlador HTTP
 */
@Module({
  imports: [TypeOrmModule.forFeature([MedicoOrmEntity])],
  providers: [
    {
      provide: MEDICO_REPOSITORY,
      useClass: TypeOrmMedicoRepository,
    },
    RegistrarMedicoUseCase,
    BuscarMedicoUseCase,
    ListarMedicosUseCase,
  ],
  controllers: [MedicosController],
})
export class MedicosModule {}
