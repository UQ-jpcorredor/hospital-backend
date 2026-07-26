import { Inject, Injectable } from '@nestjs/common';
import { CITA_REPOSITORY } from '../domain/ports/cita-repository.port';
import type { CitaRepositoryPort } from '../domain/ports/cita-repository.port';
import { Cita } from '../domain/cita.entity';
import { CitaNoEncontradaError } from '../domain/errors/cita-no-encontrada.error';

@Injectable()
export class BuscarCitaUseCase {
  constructor(
    @Inject(CITA_REPOSITORY)
    private readonly citaRepository: CitaRepositoryPort,
  ) {}

  async ejecutar(id: string): Promise<Cita> {
    const cita = await this.citaRepository.buscarPorId(id);
    if (!cita) throw new CitaNoEncontradaError(id);
    return cita;
  }
}
