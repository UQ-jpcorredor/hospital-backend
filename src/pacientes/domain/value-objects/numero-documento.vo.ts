import { NumeroDocumentoInvalidoError } from '../errors/numero-documento-invalido.error';

/**
 * Value Object: NumeroDocumento
 *
 * Representa el número de identificación del paciente o médico.
 * Es inmutable y se valida en construcción — un NumeroDocumento inválido
 * no puede existir en el sistema. Se compara por valor, no por referencia.
 *
 * Regla de negocio: solo acepta cadenas de 6 a 10 dígitos numéricos.
 */
export class NumeroDocumento {
  private static readonly PATRON = /^\d{6,10}$/;

  readonly valor: string;

  constructor(valor: string) {
    if (!NumeroDocumento.PATRON.test(valor)) {
      throw new NumeroDocumentoInvalidoError(valor);
    }
    this.valor = valor;
  }

  /** Igualdad estructural: dos NumeroDocumento con el mismo valor son iguales. */
  equals(otro: NumeroDocumento): boolean {
    return this.valor === otro.valor;
  }

  toString(): string {
    return this.valor;
  }
}
