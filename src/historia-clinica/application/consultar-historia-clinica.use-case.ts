import { Inject, Injectable } from '@nestjs/common';
import { HISTORIA_CLINICA_EVENT_STORE } from '../domain/ports/historia-clinica-event-store.port';
import type { HistoriaClinicaEventStorePort } from '../domain/ports/historia-clinica-event-store.port';
import { HistoriaClinica } from '../domain/historia-clinica.entity';
import { HistoriaClinicaNoEncontradaError } from '../domain/errors/historia-clinica-no-encontrada.error';

/**
 * Caso de uso: ConsultarHistoriaClinicaUseCase
 *
 * Reconstruye la HistoriaClinica actual desde el stream completo de eventos.
 * Útil para la vista de lectura del médico (todas las entradas en orden).
 */
@Injectable()
export class ConsultarHistoriaClinicaUseCase {
  constructor(
    @Inject(HISTORIA_CLINICA_EVENT_STORE)
    private readonly eventStore: HistoriaClinicaEventStorePort,
  ) {}

  async ejecutar(historiaClinicaId: string): Promise<HistoriaClinica> {
    const eventos = await this.eventStore.obtenerEventos(historiaClinicaId);
    if (eventos.length === 0) {
      throw new HistoriaClinicaNoEncontradaError(historiaClinicaId);
    }
    return HistoriaClinica.desdeEventos(eventos);
  }
}
