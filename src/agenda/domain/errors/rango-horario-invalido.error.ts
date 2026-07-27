import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: RangoHorarioInvalidoError
 *
 * Se lanza cuando un intervalo de fechas no cumple con las invariantes
 * del Value Object RangoHorario.
 * Capturado por DomainExceptionFilter (400 Bad Request).
 */
export class RangoHorarioInvalidoError extends DomainError {
  constructor(mensaje: string) {
    super(mensaje);
  }
}
