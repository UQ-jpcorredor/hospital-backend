import { Inject, Injectable } from '@nestjs/common';
import { DISPENSACION_REPOSITORY } from '../domain/ports/dispensacion-repository.port';
import type { DispensacionRepositoryPort } from '../domain/ports/dispensacion-repository.port';
import { Dispensacion } from '../domain/dispensacion.entity';

export interface RegistrarDispensacionCommand {
  historiaClinicaId: string;
  pacienteId: string;
  medicoId: string;
  receta: string;
}

/**
 * Caso de uso: RegistrarDispensacionUseCase
 *
 * Llamado por el listener RegistrarDispensacionAlRecibirRecetaListener.
 * Crea una Dispensacion en estado PENDIENTE para que el personal de farmacia
 * la procese.
 */
@Injectable()
export class RegistrarDispensacionUseCase {
  constructor(
    @Inject(DISPENSACION_REPOSITORY)
    private readonly dispensacionRepository: DispensacionRepositoryPort,
  ) {}

  async ejecutar(command: RegistrarDispensacionCommand): Promise<Dispensacion> {
    const dispensacion = Dispensacion.registrar({
      historiaClinicaId: command.historiaClinicaId,
      pacienteId: command.pacienteId,
      medicoId: command.medicoId,
      receta: command.receta,
    });
    await this.dispensacionRepository.guardar(dispensacion);
    return dispensacion;
  }
}
