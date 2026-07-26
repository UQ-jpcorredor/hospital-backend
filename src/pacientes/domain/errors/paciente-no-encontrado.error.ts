import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: PacienteNoEncontradoError
 *
 * Se lanza cuando se busca un paciente por id y no existe en el sistema.
 * El DomainExceptionFilter lo traduce a HTTP 404 Not Found.
 */
export class PacienteNoEncontradoError extends DomainError {
  constructor(id: string) {
    super(`No se encontró un paciente con el id "${id}".`);
  }
}
