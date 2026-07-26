import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { HISTORIA_CLINICA_EVENT_STORE } from '../domain/ports/historia-clinica-event-store.port';
import type { HistoriaClinicaEventStorePort } from '../domain/ports/historia-clinica-event-store.port';
import { HistoriaClinica } from '../domain/historia-clinica.entity';
import { HistoriaClinicaYaExisteError } from '../domain/errors/historia-clinica-ya-existe.error';

/**
 * Caso de uso: AbrirHistoriaClinicaUseCase
 *
 * Crea el stream de una nueva HistoriaClinica para un paciente.
 * Verifica que no exista un stream previo (el stream del paciente estaría vacío
 * si no existe; si ya tiene eventos, la historia ya fue abierta).
 *
 * Flujo Event Sourcing:
 * 1. Consulta si ya existen eventos para este pacienteId.
 * 2. Si ya existe → lanza HistoriaClinicaYaExisteError.
 * 3. Crea el agregado (genera HistoriaClinicaCreada internamente).
 * 4. Persiste los eventos pendientes via el Event Store.
 * 5. Publica el Domain Event al EventBus (para notificaciones cross-context).
 */
@Injectable()
export class AbrirHistoriaClinicaUseCase {
  constructor(
    @Inject(HISTORIA_CLINICA_EVENT_STORE)
    private readonly eventStore: HistoriaClinicaEventStorePort,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async ejecutar(pacienteId: string): Promise<HistoriaClinica> {
    // Una historia no tiene un id previo asignable — se verifica por pacienteId
    // usando un id determinista (pacienteId = historiaClinicaId en este modelo).
    // Ver decision-log: "id de historia = pacienteId para simplificar búsqueda".
    const eventosExistentes = await this.eventStore.obtenerEventos(pacienteId);
    if (eventosExistentes.length > 0) {
      throw new HistoriaClinicaYaExisteError(pacienteId);
    }

    const historia = HistoriaClinica.crear(pacienteId);

    await this.eventStore.guardarEventos(
      historia.id,
      historia.liberarEventosPendientes(),
      0,
    );

    return historia;
  }
}
