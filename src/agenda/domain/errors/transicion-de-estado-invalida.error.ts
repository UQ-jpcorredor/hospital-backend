import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: TransicionDeEstadoInvalidaError
 *
 * Se lanza cuando se intenta una transición de estado inválida
 * (ej. confirmar una cita ya cancelada). HTTP 409 Conflict.
 */
export class TransicionDeEstadoInvalidaError extends DomainError {
  constructor(estadoActual: string, transicionIntentada: string) {
    super(
      `No se puede "${transicionIntentada}" una cita en estado "${estadoActual}".`,
    );
  }
}
