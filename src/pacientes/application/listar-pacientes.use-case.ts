import { Inject, Injectable } from '@nestjs/common';
import { PACIENTE_REPOSITORY } from '../domain/ports/paciente-repository.port';
import type { PacienteRepositoryPort } from '../domain/ports/paciente-repository.port';
import { Paciente } from '../domain/paciente.entity';

/**
 * Caso de uso: ListarPacientesUseCase
 *
 * Retorna todos los pacientes registrados en el sistema.
 * No hay paginación en el alcance actual de la prueba.
 * Si el sistema creciera, este caso de uso sería el punto de extensión
 * para añadir filtros o cursores de paginación.
 */
@Injectable()
export class ListarPacientesUseCase {
  constructor(
    @Inject(PACIENTE_REPOSITORY)
    private readonly pacienteRepository: PacienteRepositoryPort,
  ) {}

  async ejecutar(): Promise<Paciente[]> {
    return this.pacienteRepository.listar();
  }
}
