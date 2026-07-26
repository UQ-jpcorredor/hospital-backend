import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: PacienteYaTieneCitaError
 *
 * Se lanza cuando se intenta solicitar una cita en un rango horario en que
 * el paciente ya tiene otra cita activa (solapamiento de rangos). HTTP 409.
 */
export class PacienteYaTieneCitaError extends DomainError {
  constructor(pacienteId: string, inicio: Date, fin: Date) {
    super(
      `El paciente "${pacienteId}" ya tiene una cita activa entre ` +
        `${inicio.toISOString()} y ${fin.toISOString()}.`,
    );
  }
}
