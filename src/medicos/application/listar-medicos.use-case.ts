import { Inject, Injectable } from '@nestjs/common';
import { MEDICO_REPOSITORY } from '../domain/ports/medico-repository.port';
import type { MedicoRepositoryPort } from '../domain/ports/medico-repository.port';
import { Medico } from '../domain/medico.entity';

/**
 * Caso de uso: ListarMedicosUseCase
 *
 * Retorna todos los médicos registrados en el sistema.
 */
@Injectable()
export class ListarMedicosUseCase {
  constructor(
    @Inject(MEDICO_REPOSITORY)
    private readonly medicoRepository: MedicoRepositoryPort,
  ) {}

  async ejecutar(): Promise<Medico[]> {
    return this.medicoRepository.listar();
  }
}
