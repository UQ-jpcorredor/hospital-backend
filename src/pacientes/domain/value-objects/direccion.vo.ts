/**
 * Value Object: Direccion
 *
 * Representa la dirección de residencia del paciente. Es opcional en el
 * agregado Paciente. Al ser un Value Object, se compara por sus atributos
 * (dos direcciones con los mismos datos son la misma dirección) y es inmutable.
 */
export class Direccion {
  readonly calle: string;
  readonly ciudad: string;

  constructor(calle: string, ciudad: string) {
    if (!calle || calle.trim().length === 0) {
      throw new Error('La calle de la dirección no puede estar vacía.');
    }
    if (!ciudad || ciudad.trim().length === 0) {
      throw new Error('La ciudad de la dirección no puede estar vacía.');
    }
    this.calle = calle.trim();
    this.ciudad = ciudad.trim();
  }

  /** Igualdad estructural: compara por valor de atributos. */
  equals(otra: Direccion): boolean {
    return this.calle === otra.calle && this.ciudad === otra.ciudad;
  }

  toString(): string {
    return `${this.calle}, ${this.ciudad}`;
  }
}
