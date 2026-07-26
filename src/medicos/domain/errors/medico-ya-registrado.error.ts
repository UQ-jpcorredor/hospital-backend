import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: MedicoYaRegistradoError
 *
 * Se lanza cuando se intenta registrar un médico con un número de
 * documento que ya existe. Mapeado a HTTP 409 Conflict.
 */
export class MedicoYaRegistradoError extends DomainError {
  constructor(numeroDocumento: string) {
    super(
      `Ya existe un médico registrado con el número de documento "${numeroDocumento}".`,
    );
  }
}
