/**
 * Entidad hija: EntradaClinica
 *
 * Representa una nota de evolución clínica dentro de una HistoriaClinica.
 * Es una entidad (no un VO) porque tiene identidad propia — dos entradas
 * con el mismo texto en la misma fecha son entidades distintas (cada una
 * tiene su id único).
 *
 * No tiene constructor público — se construye solo desde el evento
 * EntradaClinicaAgregada, para garantizar que toda entrada nació de un evento.
 */
export class EntradaClinica {
  readonly id: string;
  readonly fecha: Date;
  readonly medicoId: string;
  readonly diagnostico: string;
  readonly notas: string;
  readonly receta: string | null;

  private constructor(params: {
    id: string;
    fecha: Date;
    medicoId: string;
    diagnostico: string;
    notas: string;
    receta: string | null;
  }) {
    this.id = params.id;
    this.fecha = params.fecha;
    this.medicoId = params.medicoId;
    this.diagnostico = params.diagnostico;
    this.notas = params.notas;
    this.receta = params.receta;
  }

  /**
   * Construye una EntradaClinica desde el evento EntradaClinicaAgregada.
   * Es el único punto de construcción — garantiza que siempre viene de un evento.
   */
  static desdeEvento(evento: {
    entradaId: string;
    ocurrioEn: Date;
    medicoId: string;
    diagnostico: string;
    notas: string;
    receta: string | null;
  }): EntradaClinica {
    return new EntradaClinica({
      id: evento.entradaId,
      fecha: evento.ocurrioEn,
      medicoId: evento.medicoId,
      diagnostico: evento.diagnostico,
      notas: evento.notas,
      receta: evento.receta,
    });
  }
}
