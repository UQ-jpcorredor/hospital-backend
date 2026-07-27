import { NumeroDocumentoInvalidoError } from '../errors/numero-documento-invalido.error';

/**
 * Value Object: NumeroDocumento (Bounded Context Médicos)
 *
 * Copia propia del VO dentro de este bounded context para mantener
 * el aislamiento entre contextos — cada BC es dueño de sus tipos,
 * aunque sean estructuralmente similares al de Pacientes.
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

  equals(otro: NumeroDocumento): boolean {
    return this.valor === otro.valor;
  }

  toString(): string {
    return this.valor;
  }
}
