import { AggregateRoot } from '../../shared/domain/aggregate-root';
import { NumeroDocumento } from './value-objects/numero-documento.vo';
import { Direccion } from './value-objects/direccion.vo';
import { PacienteRegistrado } from './events/paciente-registrado.event';
import { randomUUID } from 'crypto';

/**
 * Enum: TipoAfiliacion
 * Define el régimen de salud al que pertenece el paciente en Colombia.
 */
export enum TipoAfiliacion {
  CONTRIBUTIVO = 'CONTRIBUTIVO',
  SUBSIDIADO = 'SUBSIDIADO',
  PARTICULAR = 'PARTICULAR',
}

/**
 * Parámetros para el factory method Paciente.crear().
 * No incluye 'id' porque lo genera el propio agregado.
 */
export interface CrearPacienteParams {
  nombre: string;
  numeroDocumento: NumeroDocumento;
  fechaNacimiento: Date;
  tipoAfiliacion: TipoAfiliacion;
  telefono?: string;
  direccion?: Direccion;
}

/**
 * Parámetros para el factory method Paciente.reconstruir().
 * Incluye 'id' porque el objeto ya existe en persistencia.
 */
export interface ReconstruirPacienteParams {
  id: string;
  nombre: string;
  numeroDocumento: NumeroDocumento;
  fechaNacimiento: Date;
  tipoAfiliacion: TipoAfiliacion;
  telefono?: string;
  direccion?: Direccion;
}

/**
 * Aggregate Root: Paciente
 *
 * Responsable de la identidad y datos demográficos de la persona atendida.
 * Es un agregado simple: no tiene entidades hijas — toda la información
 * relevante al paciente como persona (no su historial médico ni sus citas)
 * se gestiona aquí.
 *
 * Invariantes:
 * - El número de documento es único en el sistema (verificado en el caso de uso).
 * - La fecha de nacimiento no puede ser futura.
 */
export class Paciente extends AggregateRoot {
  readonly id: string;
  readonly nombre: string;
  readonly numeroDocumento: NumeroDocumento;
  readonly fechaNacimiento: Date;
  readonly tipoAfiliacion: TipoAfiliacion;
  readonly telefono?: string;
  readonly direccion?: Direccion;

  /** Constructor privado — usar factory methods crear() o reconstruir(). */
  private constructor(params: ReconstruirPacienteParams) {
    super();
    this.id = params.id;
    this.nombre = params.nombre;
    this.numeroDocumento = params.numeroDocumento;
    this.fechaNacimiento = params.fechaNacimiento;
    this.tipoAfiliacion = params.tipoAfiliacion;
    this.telefono = params.telefono;
    this.direccion = params.direccion;
  }

  /**
   * Factory method de creación: genera un nuevo Paciente con un UUID nuevo
   * y emite el evento PacienteRegistrado.
   * Usar cuando el paciente NO existe todavía en el sistema.
   */
  static crear(params: CrearPacienteParams): Paciente {
    const paciente = new Paciente({
      id: randomUUID(),
      ...params,
    });
    paciente.agregarEvento(
      new PacienteRegistrado(
        paciente.id,
        paciente.nombre,
        paciente.numeroDocumento.valor,
      ),
    );
    return paciente;
  }

  /**
   * Factory method de reconstrucción: hidrata el agregado desde persistencia.
   * No genera eventos — el objeto ya existía, no ocurrió ningún cambio de dominio.
   */
  static reconstruir(params: ReconstruirPacienteParams): Paciente {
    return new Paciente(params);
  }
}
