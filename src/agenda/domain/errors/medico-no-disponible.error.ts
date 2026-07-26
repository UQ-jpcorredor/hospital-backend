import { DomainError } from '../../../shared/domain/domain-error';

/**
 * Error de dominio: MedicoNoDisponibleError
 *
 * Se lanza cuando se intenta solicitar una cita en un rango horario en que
 * el médico ya tiene otra cita activa (solapamiento de rangos). HTTP 409.
 */
export class MedicoNoDisponibleError extends DomainError {
  constructor(medicoId: string, inicio: Date, fin: Date) {
    super(
      `El médico "${medicoId}" ya tiene una cita activa entre ` +
        `${inicio.toISOString()} y ${fin.toISOString()}.`,
    );
  }
}
