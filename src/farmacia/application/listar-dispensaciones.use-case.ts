import { Inject, Injectable } from '@nestjs/common';
import { DISPENSACION_REPOSITORY } from '../domain/ports/dispensacion-repository.port';
import type { DispensacionRepositoryPort } from '../domain/ports/dispensacion-repository.port';
import { Dispensacion } from '../domain/dispensacion.entity';

@Injectable()
export class ListarDispensacionesUseCase {
  constructor(
    @Inject(DISPENSACION_REPOSITORY)
    private readonly dispensacionRepository: DispensacionRepositoryPort,
  ) {}

  async ejecutar(): Promise<Dispensacion[]> {
    return this.dispensacionRepository.listar();
  }
}
