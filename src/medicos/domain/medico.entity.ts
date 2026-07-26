import { AggregateRoot } from '../../shared/domain/aggregate-root';
import { NumeroDocumento } from './value-objects/numero-documento.vo';
import { MedicoRegistrado } from './events/medico-registrado.event';
import { randomUUID } from 'crypto';

/**
 * Parámetros para el factory method Medico.crear().
 */
export interface CrearMedicoParams {
  nombre: string;
  numeroDocumento: NumeroDocumento;
  especialidad: string;
  numeroRegistroMedico: string;
}

/**
 * Parámetros para el factory method Medico.reconstruir().
 */
export interface ReconstruirMedicoParams {
  id: string;
  nombre: string;
  numeroDocumento: NumeroDocumento;
  especialidad: string;
  numeroRegistroMedico: string;
}

/**
 * Aggregate Root: Medico
 *
 * Responsable de la identidad profesional del personal médico.
 * Es un agregado simple sin entidades hijas en el alcance actual.
 *
 * Campos (per hospital-domain): id, nombre, numeroDocumento (VO),
 * especialidad, numeroRegistroMedico.
 *
 * Invariantes:
 * - El número de documento es único en el sistema (verificado en el caso de uso).
 * - El número de registro médico no puede estar vacío.
 */
export class Medico extends AggregateRoot {
  readonly id: string;
  readonly nombre: string;
  readonly numeroDocumento: NumeroDocumento;
  readonly especialidad: string;
  readonly numeroRegistroMedico: string;

  /** Constructor privado — usar factory methods crear() o reconstruir(). */
  private constructor(params: ReconstruirMedicoParams) {
    super();
    this.id = params.id;
    this.nombre = params.nombre;
    this.numeroDocumento = params.numeroDocumento;
    this.especialidad = params.especialidad;
    this.numeroRegistroMedico = params.numeroRegistroMedico;
  }

  /**
   * Factory method de creación: genera un nuevo Medico con UUID nuevo
   * y emite el evento MedicoRegistrado.
   */
  static crear(params: CrearMedicoParams): Medico {
    if (!params.numeroRegistroMedico || params.numeroRegistroMedico.trim().length === 0) {
      throw new Error('El número de registro médico no puede estar vacío.');
    }

    const medico = new Medico({
      id: randomUUID(),
      ...params,
    });

    medico.agregarEvento(
      new MedicoRegistrado(
        medico.id,
        medico.nombre,
        medico.numeroDocumento.valor,
        medico.especialidad,
      ),
    );

    return medico;
  }

  /**
   * Factory method de reconstrucción: hidrata el agregado desde persistencia.
   * No genera eventos — el objeto ya existía.
   */
  static reconstruir(params: ReconstruirMedicoParams): Medico {
    return new Medico(params);
  }
}
