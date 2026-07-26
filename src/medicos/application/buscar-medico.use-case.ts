import { Inject, Injectable } from '@nestjs/common';
import { MEDICO_REPOSITORY } from '../domain/ports/medico-repository.port';
import type { MedicoRepositoryPort } from '../domain/ports/medico-repository.port';
import { Medico } from '../domain/medico.entity';
import { MedicoNoEncontradoError } from '../domain/errors/medico-no-encontrado.error';

/**
 * Caso de uso: BuscarMedicoUseCase
 *
 * Recupera un médico por su id. Lanza MedicoNoEncontradoError si no existe.
 */
@Injectable()
export class BuscarMedicoUseCase {
  constructor(
    @Inject(MEDICO_REPOSITORY)
    private readonly medicoRepository: MedicoRepositoryPort,
  ) {}

  async ejecutar(id: string): Promise<Medico> {
    const medico = await this.medicoRepository.buscarPorId(id);
    if (!medico) {
      throw new MedicoNoEncontradoError(id);
    }
    return medico;
  }
}
