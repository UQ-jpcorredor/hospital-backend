import { DomainError } from '../../../shared/domain/domain-error';

export class CitaNoEncontradaError extends DomainError {
  constructor(id: string) {
    super(`No se encontró una cita con el id "${id}".`);
  }
}
