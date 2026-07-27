import { MontoInvalidoError } from '../errors/monto-invalido.error';

/**
 * Value Object: Dinero
 *
 * Representa un monto monetario con su moneda asociada.
 * Inmutable — no hay operaciones mutantes, solo métodos que retornan nuevos VOs.
 *
 * Invariantes:
 * - monto debe ser un número positivo (> 0)
 * - moneda no puede estar vacía
 */
export class Dinero {
  readonly monto: number;
  readonly moneda: string;

  constructor(monto: number, moneda = 'COP') {
    if (monto <= 0 || !isFinite(monto)) {
      throw new MontoInvalidoError(
        `El monto de Dinero debe ser un número positivo. Recibido: ${monto}`,
      );
    }
    if (!moneda || moneda.trim().length === 0) {
      throw new MontoInvalidoError('La moneda no puede estar vacía.');
    }
    this.monto = monto;
    this.moneda = moneda.trim().toUpperCase();
  }

  equals(otro: Dinero): boolean {
    return this.monto === otro.monto && this.moneda === otro.moneda;
  }

  toString(): string {
    return `${this.moneda} ${this.monto.toFixed(2)}`;
  }
}
