import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CITA_REPOSITORY } from '../domain/ports/cita-repository.port';
import type { CitaRepositoryPort } from '../domain/ports/cita-repository.port';
import { CitaNoEncontradaError } from '../domain/errors/cita-no-encontrada.error';

/**
 * Caso de uso: MarcarCitaComoAtendidaUseCase
 *
 * Solo aplica a citas en estado CONFIRMADA. El agregado valida la invariante.
 * Publica CitaAtendida — evento consumido por Facturación.
 */
@Injectable()
export class MarcarCitaComoAtendidaUseCase {
  constructor(
    @Inject(CITA_REPOSITORY)
    private readonly citaRepository: CitaRepositoryPort,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async ejecutar(citaId: string): Promise<void> {
    const cita = await this.citaRepository.buscarPorId(citaId);
    if (!cita) throw new CitaNoEncontradaError(citaId);

    cita.marcarComoAtendida();

    await this.citaRepository.guardar(cita);

    cita
      .liberarEventos()
      .forEach((evento) =>
        this.eventEmitter.emit(evento.constructor.name, evento),
      );
  }
}
