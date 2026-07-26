import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { HISTORIA_CLINICA_EVENT_STORE } from '../domain/ports/historia-clinica-event-store.port';
import type { HistoriaClinicaEventStorePort } from '../domain/ports/historia-clinica-event-store.port';
import { HistoriaClinica } from '../domain/historia-clinica.entity';
import { HistoriaClinicaNoEncontradaError } from '../domain/errors/historia-clinica-no-encontrada.error';
import { EntradaClinicaAgregada } from '../domain/events/entrada-clinica-agregada.event';

export interface AgregarEntradaCommand {
  historiaClinicaId: string;
  diagnostico: string;
  notas: string;
  medicoId: string;
  receta?: string;
}

/**
 * Caso de uso: AgregarEntradaClinicaUseCase
 *
 * Flujo Event Sourcing:
 * 1. Obtiene el stream completo de eventos desde el Event Store.
 * 2. Reconstruye el agregado llamando a HistoriaClinica.desdeEventos().
 * 3. Invoca agregarEntrada() → el agregado genera EntradaClinicaAgregada.
 * 4. Persiste los nuevos eventos pendientes (versionEsperada = version actual).
 * 5. Publica el Domain Event al EventBus (Farmacia lo escucha si hay receta).
 */
@Injectable()
export class AgregarEntradaClinicaUseCase {
  constructor(
    @Inject(HISTORIA_CLINICA_EVENT_STORE)
    private readonly eventStore: HistoriaClinicaEventStorePort,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async ejecutar(command: AgregarEntradaCommand): Promise<HistoriaClinica> {
    // 1. Cargar stream
    const eventos = await this.eventStore.obtenerEventos(command.historiaClinicaId);
    if (eventos.length === 0) {
      throw new HistoriaClinicaNoEncontradaError(command.historiaClinicaId);
    }

    // 2. Reconstruir el agregado desde el stream
    const historia = HistoriaClinica.desdeEventos(eventos);
    const versionAntes = historia.version;

    // 3. Ejecutar el comando de dominio
    historia.agregarEntrada(
      command.diagnostico,
      command.notas,
      command.medicoId,
      command.receta ?? null,
    );

    // 4. Persistir solo los nuevos eventos
    const eventosPendientes = historia.liberarEventosPendientes();
    await this.eventStore.guardarEventos(
      historia.id,
      eventosPendientes,
      versionAntes,
    );

    // 5. Publicar Domain Events al EventBus (Farmacia escucha EntradaClinicaAgregada)
    eventosPendientes.forEach((evento) => {
      if (evento instanceof EntradaClinicaAgregada && evento.receta) {
        // Solo publica si la entrada tiene receta — Farmacia se suscribe aquí
        this.eventEmitter.emit(EntradaClinicaAgregada.name, evento);
      }
    });

    return historia;
  }
}
