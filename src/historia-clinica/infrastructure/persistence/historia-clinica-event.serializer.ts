import { HistoriaClinicaCreada } from '../../domain/events/historia-clinica-creada.event';
import { EntradaClinicaAgregada } from '../../domain/events/entrada-clinica-agregada.event';

/**
 * Serializador/deserializador de eventos para el Event Store.
 *
 * Traduce entre las clases de eventos de dominio y el payload JSON que
 * se almacena en la tabla `eventos_historia_clinica`.
 *
 * Si en el futuro se agrega un nuevo tipo de evento, solo hay que agregar
 * un case aquí — ninguna otra clase necesita cambiar.
 */
export class HistoriaClinicaEventSerializer {
  /**
   * Convierte un evento de dominio en el payload JSON para persistir.
   */
  static serializar(evento: unknown): {
    tipoEvento: string;
    payload: Record<string, unknown>;
  } {
    if (evento instanceof HistoriaClinicaCreada) {
      return {
        tipoEvento: 'HistoriaClinicaCreada',
        payload: {
          historiaClinicaId: evento.historiaClinicaId,
          pacienteId: evento.pacienteId,
          ocurrioEn: evento.ocurrioEn.toISOString(),
        },
      };
    }
    if (evento instanceof EntradaClinicaAgregada) {
      return {
        tipoEvento: 'EntradaClinicaAgregada',
        payload: {
          historiaClinicaId: evento.historiaClinicaId,
          entradaId: evento.entradaId,
          diagnostico: evento.diagnostico,
          notas: evento.notas,
          medicoId: evento.medicoId,
          receta: evento.receta,
          ocurrioEn: evento.ocurrioEn.toISOString(),
          pacienteId: evento.pacienteId,
        },
      };
    }
    throw new Error(
      `Tipo de evento desconocido: ${(evento as object)?.constructor?.name}`,
    );
  }

  /**
   * Reconstruye un evento de dominio desde el payload JSON almacenado.
   */
  static deserializar(
    tipoEvento: string,
    payload: Record<string, unknown>,
  ): unknown {
    switch (tipoEvento) {
      case 'HistoriaClinicaCreada':
        return new HistoriaClinicaCreada(
          payload.historiaClinicaId as string,
          payload.pacienteId as string,
          new Date(payload.ocurrioEn as string),
        );
      case 'EntradaClinicaAgregada':
        return new EntradaClinicaAgregada(
          payload.historiaClinicaId as string,
          payload.entradaId as string,
          payload.diagnostico as string,
          payload.notas as string,
          payload.medicoId as string,
          (payload.receta as string | null) ?? null,
          new Date(payload.ocurrioEn as string),
          (payload.pacienteId as string) ?? '',
        );
      default:
        throw new Error(`Tipo de evento desconocido al deserializar: "${tipoEvento}"`);
    }
  }
}
