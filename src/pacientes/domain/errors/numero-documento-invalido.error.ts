import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: NumeroDocumentoInvalidoError
 *
 * Se lanza cuando un número de documento de paciente no cumple con el formato
 * o invariante del Value Object NumeroDocumento.
 * Capturado por DomainExceptionFilter (400 Bad Request).
 */
export class NumeroDocumentoInvalidoError extends DomainError {
  constructor(valor: string) {
    super(
      `Número de documento inválido: "${valor}". Debe contener entre 6 y 10 dígitos numéricos.`,
    );
  }
}
