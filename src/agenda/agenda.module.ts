import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CitaOrmEntity } from './infrastructure/persistence/cita-orm.entity';
import { TypeOrmCitaRepository } from './infrastructure/persistence/typeorm-cita.repository';
import { CITA_REPOSITORY } from './domain/ports/cita-repository.port';
import { SolicitarCitaUseCase } from './application/solicitar-cita.use-case';
import { ConfirmarCitaUseCase } from './application/confirmar-cita.use-case';
import { CancelarCitaUseCase } from './application/cancelar-cita.use-case';
import { MarcarCitaComoAtendidaUseCase } from './application/marcar-cita-como-atendida.use-case';
import { BuscarCitaUseCase } from './application/buscar-cita.use-case';
import { ListarCitasUseCase } from './application/listar-citas.use-case';
import { CitasController } from './infrastructure/http/citas.controller';

/**
 * Módulo NestJS: AgendaModule
 *
 * Wiring completo del bounded context Agenda:
 * - TypeORM con CitaOrmEntity
 * - Token CITA_REPOSITORY → TypeOrmCitaRepository
 * - 6 casos de uso
 * - CitasController
 */
@Module({
  imports: [TypeOrmModule.forFeature([CitaOrmEntity])],
  providers: [
    { provide: CITA_REPOSITORY, useClass: TypeOrmCitaRepository },
    SolicitarCitaUseCase,
    ConfirmarCitaUseCase,
    CancelarCitaUseCase,
    MarcarCitaComoAtendidaUseCase,
    BuscarCitaUseCase,
    ListarCitasUseCase,
  ],
  controllers: [CitasController],
  /**
   * Se exporta CitaOrmEntity por si otros módulos (Facturación) necesitan
   * consultar datos de citas en el futuro. Por ahora no se usa — los contextos
   * se comunican solo por eventos.
   */
})
export class AgendaModule {}
