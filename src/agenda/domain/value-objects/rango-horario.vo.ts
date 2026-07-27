import { RangoHorarioInvalidoError } from '../errors/rango-horario-invalido.error';

/**
 * Value Object: RangoHorario
 *
 * Representa el intervalo de tiempo de una cita médica.
 * Es inmutable y se valida en construcción.
 *
 * Invariantes:
 * - inicio debe ser anterior a fin.
 * - La duración mínima es de 1 minuto.
 */
export class RangoHorario {
  readonly inicio: Date;
  readonly fin: Date;

  constructor(inicio: Date, fin: Date) {
    if (!(inicio instanceof Date) || isNaN(inicio.getTime())) {
      throw new RangoHorarioInvalidoError(
        'La fecha de inicio del rango horario no es válida.',
      );
    }
    if (!(fin instanceof Date) || isNaN(fin.getTime())) {
      throw new RangoHorarioInvalidoError(
        'La fecha de fin del rango horario no es válida.',
      );
    }
    if (inicio >= fin) {
      throw new RangoHorarioInvalidoError(
        'El inicio del rango horario debe ser anterior al fin.',
      );
    }
    this.inicio = inicio;
    this.fin = fin;
  }

  /** Duración en minutos. */
  duracionMinutos(): number {
    return (this.fin.getTime() - this.inicio.getTime()) / 60_000;
  }

  /** Igualdad estructural: dos rangos son iguales si tienen el mismo inicio y fin. */
  equals(otro: RangoHorario): boolean {
    return (
      this.inicio.getTime() === otro.inicio.getTime() &&
      this.fin.getTime() === otro.fin.getTime()
    );
  }

  toString(): string {
    return `${this.inicio.toISOString()} → ${this.fin.toISOString()}`;
  }
}
