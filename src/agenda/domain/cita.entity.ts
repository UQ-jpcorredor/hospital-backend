import { AggregateRoot } from '../../shared/domain/aggregate-root';
import { RangoHorario } from './value-objects/rango-horario.vo';
import { CitaSolicitada } from './events/cita-solicitada.event';
import { CitaConfirmada } from './events/cita-confirmada.event';
import { CitaCancelada } from './events/cita-cancelada.event';
import { CitaAtendida } from './events/cita-atendida.event';
import { TransicionDeEstadoInvalidaError } from './errors/transicion-de-estado-invalida.error';
import { randomUUID } from 'crypto';

/**
 * Enum: EstadoDeCita
 * Ciclo de vida válido: SOLICITADA → CONFIRMADA → ATENDIDA
 *                               ↘ CANCELADA (desde SOLICITADA o CONFIRMADA)
 */
export enum EstadoDeCita {
  SOLICITADA = 'SOLICITADA',
  CONFIRMADA = 'CONFIRMADA',
  CANCELADA = 'CANCELADA',
  ATENDIDA = 'ATENDIDA',
}

export interface SolicitarCitaParams {
  pacienteId: string;
  medicoId: string;
  rangoHorario: RangoHorario;
  motivoConsulta?: string;
}

export interface ReconstruirCitaParams {
  id: string;
  pacienteId: string;
  medicoId: string;
  rangoHorario: RangoHorario;
  estado: EstadoDeCita;
  motivoConsulta?: string;
}

/**
 * Aggregate Root: Cita
 *
 * Controla su propio ciclo de vida a través de métodos de transición de estado.
 * Ninguna clase externa modifica el estado de una Cita directamente.
 *
 * Las invariantes de negocio (qué transiciones son válidas) viven aquí,
 * dentro de cada método, lanzando TransicionDeEstadoInvalidaError si se violan.
 * Los eventos se acumulan internamente y son liberados por el caso de uso
 * tras persistir, usando liberarEventos() heredado de AggregateRoot.
 *
 * Referencia a Paciente y Médico solo por id — nunca por objeto completo,
 * respetando el aislamiento entre bounded contexts.
 */
export class Cita extends AggregateRoot {
  readonly id: string;
  readonly pacienteId: string;
  readonly medicoId: string;
  readonly rangoHorario: RangoHorario;
  readonly motivoConsulta?: string;

  /** Mutable controlado exclusivamente por los métodos de transición. */
  private _estado: EstadoDeCita;

  get estado(): EstadoDeCita {
    return this._estado;
  }

  private constructor(params: ReconstruirCitaParams) {
    super();
    this.id = params.id;
    this.pacienteId = params.pacienteId;
    this.medicoId = params.medicoId;
    this.rangoHorario = params.rangoHorario;
    this._estado = params.estado;
    this.motivoConsulta = params.motivoConsulta;
  }

  // ─────────────────────────────────────────────
  // Factory methods
  // ─────────────────────────────────────────────

  /**
   * Crea una nueva Cita en estado SOLICITADA y emite CitaSolicitada.
   * Es el punto de entrada para el ciclo de vida de una cita.
   */
  static solicitar(params: SolicitarCitaParams): Cita {
    const cita = new Cita({
      id: randomUUID(),
      pacienteId: params.pacienteId,
      medicoId: params.medicoId,
      rangoHorario: params.rangoHorario,
      estado: EstadoDeCita.SOLICITADA,
      motivoConsulta: params.motivoConsulta,
    });
    cita.agregarEvento(
      new CitaSolicitada(cita.id, cita.pacienteId, cita.medicoId),
    );
    return cita;
  }

  /**
   * Reconstruye una Cita desde persistencia sin emitir eventos.
   */
  static reconstruir(params: ReconstruirCitaParams): Cita {
    return new Cita(params);
  }

  // ─────────────────────────────────────────────
  // Métodos de transición de estado
  // ─────────────────────────────────────────────

  /**
   * Confirma la cita.
   * Solo válido si el estado actual es SOLICITADA.
   * Emite CitaConfirmada — no tiene consumidor en el alcance actual.
   */
  confirmar(): void {
    if (this._estado !== EstadoDeCita.SOLICITADA) {
      throw new TransicionDeEstadoInvalidaError(this._estado, 'confirmar');
    }
    this._estado = EstadoDeCita.CONFIRMADA;
    this.agregarEvento(
      new CitaConfirmada(this.id, this.pacienteId, this.medicoId),
    );
  }

  /**
   * Cancela la cita.
   * Solo válido si el estado actual es SOLICITADA o CONFIRMADA.
   * Una cita ATENDIDA no se puede cancelar.
   */
  cancelar(): void {
    if (
      this._estado !== EstadoDeCita.SOLICITADA &&
      this._estado !== EstadoDeCita.CONFIRMADA
    ) {
      throw new TransicionDeEstadoInvalidaError(this._estado, 'cancelar');
    }
    this._estado = EstadoDeCita.CANCELADA;
    this.agregarEvento(
      new CitaCancelada(this.id, this.pacienteId, this.medicoId),
    );
  }

  /**
   * Marca la cita como atendida.
   * Solo válido si el estado actual es CONFIRMADA.
   * Emite CitaAtendida — consumido por Facturación e Historia Clínica.
   */
  marcarComoAtendida(): void {
    if (this._estado !== EstadoDeCita.CONFIRMADA) {
      throw new TransicionDeEstadoInvalidaError(
        this._estado,
        'marcarComoAtendida',
      );
    }
    this._estado = EstadoDeCita.ATENDIDA;
    this.agregarEvento(
      new CitaAtendida(this.id, this.pacienteId, this.medicoId),
    );
  }
}
