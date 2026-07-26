import { AggregateRoot } from '../../shared/domain/aggregate-root';
import { Dinero } from './value-objects/dinero.vo';
import { FacturaGenerada } from './events/factura-generada.event';
import { FacturaPagada } from './events/factura-pagada.event';
import { TransicionFacturaInvalidaError } from './errors/transicion-factura-invalida.error';
import { randomUUID } from 'crypto';

/**
 * Estado de la factura.
 * PENDIENTE → PAGADA (terminal)
 * PENDIENTE → ANULADA (terminal)
 */
export enum EstadoDeFactura {
  PENDIENTE = 'PENDIENTE',
  PAGADA = 'PAGADA',
  ANULADA = 'ANULADA',
}

export interface GenerarFacturaParams {
  citaId: string;
  pacienteId: string;
  medicoId: string;
  total: Dinero;
}

export interface ReconstruirFacturaParams extends GenerarFacturaParams {
  id: string;
  estado: EstadoDeFactura;
}

/**
 * Aggregate Root: Factura
 *
 * Generada automáticamente al atender una cita (via Domain Event CitaAtendida).
 * Su ciclo de vida: PENDIENTE → PAGADA | ANULADA.
 *
 * Referencias a Cita y Paciente solo por id — nunca por objeto completo,
 * respetando el aislamiento entre bounded contexts.
 */
export class Factura extends AggregateRoot {
  readonly id: string;
  readonly citaId: string;
  readonly pacienteId: string;
  readonly medicoId: string;
  readonly total: Dinero;

  private _estado: EstadoDeFactura;

  get estado(): EstadoDeFactura {
    return this._estado;
  }

  private constructor(params: ReconstruirFacturaParams) {
    super();
    this.id = params.id;
    this.citaId = params.citaId;
    this.pacienteId = params.pacienteId;
    this.medicoId = params.medicoId;
    this.total = params.total;
    this._estado = params.estado;
  }

  // ─────────────────────────────────────────────
  // Factory methods
  // ─────────────────────────────────────────────

  /**
   * Genera una nueva Factura en estado PENDIENTE y emite FacturaGenerada.
   * Llamado por GenerarFacturaUseCase en respuesta a CitaAtendida.
   */
  static generar(params: GenerarFacturaParams): Factura {
    const factura = new Factura({
      id: randomUUID(),
      ...params,
      estado: EstadoDeFactura.PENDIENTE,
    });
    factura.agregarEvento(
      new FacturaGenerada(
        factura.id,
        factura.citaId,
        factura.pacienteId,
        factura.total.monto,
        factura.total.moneda,
      ),
    );
    return factura;
  }

  static reconstruir(params: ReconstruirFacturaParams): Factura {
    return new Factura(params);
  }

  // ─────────────────────────────────────────────
  // Transiciones de estado
  // ─────────────────────────────────────────────

  /**
   * Registra el pago de la factura.
   * Solo válido si el estado actual es PENDIENTE.
   */
  pagar(): void {
    if (this._estado !== EstadoDeFactura.PENDIENTE) {
      throw new TransicionFacturaInvalidaError(this._estado, 'pagar');
    }
    this._estado = EstadoDeFactura.PAGADA;
    this.agregarEvento(new FacturaPagada(this.id, this.pacienteId));
  }

  /**
   * Anula la factura.
   * Solo válido si el estado actual es PENDIENTE.
   */
  anular(): void {
    if (this._estado !== EstadoDeFactura.PENDIENTE) {
      throw new TransicionFacturaInvalidaError(this._estado, 'anular');
    }
    this._estado = EstadoDeFactura.ANULADA;
  }
}
