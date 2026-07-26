import { Inject, Injectable } from '@nestjs/common';
import { PACIENTE_REPOSITORY } from '../domain/ports/paciente-repository.port';
import type { PacienteRepositoryPort } from '../domain/ports/paciente-repository.port';
import { Paciente } from '../domain/paciente.entity';
import { PacienteNoEncontradoError } from '../domain/errors/paciente-no-encontrado.error';

/**
 * Caso de uso: BuscarPacienteUseCase
 *
 * Recupera un paciente por su id. Lanza PacienteNoEncontradoError si
 * el id no corresponde a ningún paciente registrado.
 */
@Injectable()
export class BuscarPacienteUseCase {
  constructor(
    @Inject(PACIENTE_REPOSITORY)
    private readonly pacienteRepository: PacienteRepositoryPort,
  ) {}

  async ejecutar(id: string): Promise<Paciente> {
    const paciente = await this.pacienteRepository.buscarPorId(id);
    if (!paciente) {
      throw new PacienteNoEncontradoError(id);
    }
    return paciente;
  }
}
