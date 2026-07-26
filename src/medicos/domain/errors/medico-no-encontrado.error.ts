import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: MedicoNoEncontradoError
 *
 * Se lanza cuando se busca un médico por id y no existe. HTTP 404.
 */
export class MedicoNoEncontradoError extends DomainError {
  constructor(id: string) {
    super(`No se encontró un médico con el id "${id}".`);
  }
}
