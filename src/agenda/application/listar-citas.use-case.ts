import { Inject, Injectable } from '@nestjs/common';
import { CITA_REPOSITORY } from '../domain/ports/cita-repository.port';
import type { CitaRepositoryPort } from '../domain/ports/cita-repository.port';
import { Cita } from '../domain/cita.entity';

@Injectable()
export class ListarCitasUseCase {
  constructor(
    @Inject(CITA_REPOSITORY)
    private readonly citaRepository: CitaRepositoryPort,
  ) {}

  async ejecutar(): Promise<Cita[]> {
    return this.citaRepository.listar();
  }
}
