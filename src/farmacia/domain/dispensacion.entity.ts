import { AggregateRoot } from '../../shared/domain/aggregate-root';
import { randomUUID } from 'crypto';

/** Estado mínimo del ciclo de vida de una dispensación. */
export enum EstadoDeDispensacion {
  PENDIENTE = 'PENDIENTE',
  DISPENSADA = 'DISPENSADA',
}

export interface RegistrarDispensacionParams {
  historiaClinicaId: string;
  pacienteId: string;
  medicoId: string;
  receta: string;
}

export interface ReconstruirDispensacionParams extends RegistrarDispensacionParams {
  id: string;
  estado: EstadoDeDispensacion;
  fechaCreacion: Date;
}

/**
 * Aggregate Root: Dispensacion (alcance mínimo)
 *
 * Representa la orden de dispensación de medicamentos generada por una receta.
 * No modela inventario ni stock — eso está fuera del alcance acordado en
 * el skill hospital-domain.
 *
 * Creada en respuesta al Domain Event EntradaClinicaAgregada (cuando tiene receta).
 */
export class Dispensacion extends AggregateRoot {
  readonly id: string;
  readonly historiaClinicaId: string;
  readonly pacienteId: string;
  readonly medicoId: string;
  readonly receta: string;
  readonly fechaCreacion: Date;

  private _estado: EstadoDeDispensacion;

  get estado(): EstadoDeDispensacion {
    return this._estado;
  }

  private constructor(params: ReconstruirDispensacionParams) {
    super();
    this.id = params.id;
    this.historiaClinicaId = params.historiaClinicaId;
    this.pacienteId = params.pacienteId;
    this.medicoId = params.medicoId;
    this.receta = params.receta;
    this._estado = params.estado;
    this.fechaCreacion = params.fechaCreacion;
  }

  /** Crea una nueva Dispensacion en estado PENDIENTE. */
  static registrar(params: RegistrarDispensacionParams): Dispensacion {
    return new Dispensacion({
      id: randomUUID(),
      ...params,
      estado: EstadoDeDispensacion.PENDIENTE,
      fechaCreacion: new Date(),
    });
  }

  static reconstruir(params: ReconstruirDispensacionParams): Dispensacion {
    return new Dispensacion(params);
  }

  /** Marca la dispensación como entregada al paciente. */
  dispensar(): void {
    if (this._estado !== EstadoDeDispensacion.PENDIENTE) {
      throw new Error(
        `No se puede dispensar una receta en estado "${this._estado}".`,
      );
    }
    this._estado = EstadoDeDispensacion.DISPENSADA;
  }
}
