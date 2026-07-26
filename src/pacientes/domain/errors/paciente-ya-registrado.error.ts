import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: PacienteYaRegistradoError
 *
 * Se lanza cuando se intenta registrar un paciente con un número de
 * documento que ya existe en el sistema. El DomainExceptionFilter lo
 * traduce a HTTP 409 Conflict.
 */
export class PacienteYaRegistradoError extends DomainError {
  constructor(numeroDocumento: string) {
    super(
      `Ya existe un paciente registrado con el número de documento "${numeroDocumento}".`,
    );
  }
}
