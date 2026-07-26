import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PacienteOrmEntity } from './infrastructure/persistence/paciente-orm.entity';
import { TypeOrmPacienteRepository } from './infrastructure/persistence/typeorm-paciente.repository';
import { PACIENTE_REPOSITORY } from './domain/ports/paciente-repository.port';
import { RegistrarPacienteUseCase } from './application/registrar-paciente.use-case';
import { BuscarPacienteUseCase } from './application/buscar-paciente.use-case';
import { ListarPacientesUseCase } from './application/listar-pacientes.use-case';
import { PacientesController } from './infrastructure/http/pacientes.controller';

/**
 * Módulo NestJS: PacientesModule
 *
 * Registra y conecta todos los componentes del bounded context Pacientes:
 * - Entidad TypeORM para acceso a tabla
 * - Token PACIENTE_REPOSITORY → implementación TypeOrmPacienteRepository
 * - Casos de uso (RegistrarPaciente, BuscarPaciente, ListarPacientes)
 * - Controlador HTTP
 *
 * Los casos de uso usan el token PACIENTE_REPOSITORY (Symbol) para obtener
 * el repositorio — nunca dependen directamente de TypeOrmPacienteRepository,
 * cumpliendo el principio de Inversión de Dependencias (SOLID-D) y
 * Hexagonal Architecture.
 */
@Module({
  imports: [TypeOrmModule.forFeature([PacienteOrmEntity])],
  providers: [
    {
      provide: PACIENTE_REPOSITORY,
      useClass: TypeOrmPacienteRepository,
    },
    RegistrarPacienteUseCase,
    BuscarPacienteUseCase,
    ListarPacientesUseCase,
  ],
  controllers: [PacientesController],
})
export class PacientesModule {}
