import { DomainError } from '../../../shared/domain/domain-error';

export class FacturaNoEncontradaError extends DomainError {
  constructor(id: string) {
    super(`No se encontró una factura con el id "${id}".`);
  }
}
