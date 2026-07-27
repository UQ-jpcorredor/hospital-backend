import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: MontoInvalidoError
 *
 * Se lanza cuando el monto o la moneda de un objeto Dinero violan las invariantes
 * del dominio.
 * Capturado por DomainExceptionFilter (400 Bad Request).
 */
export class MontoInvalidoError extends DomainError {
  constructor(mensaje: string) {
    super(mensaje);
  }
}
