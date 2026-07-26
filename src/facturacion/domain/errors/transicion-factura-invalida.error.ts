import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: TransicionFacturaInvalidaError
 * Se lanza cuando se intenta un pago o anulación inválida (ej. pagar una factura ya pagada).
 * HTTP 409.
 */
export class TransicionFacturaInvalidaError extends DomainError {
  constructor(estadoActual: string, transicionIntentada: string) {
    super(
      `No se puede "${transicionIntentada}" una factura en estado "${estadoActual}".`,
    );
  }
}
