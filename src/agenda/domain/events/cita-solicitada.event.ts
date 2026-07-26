/**
 * Evento de dominio: CitaSolicitada
 * Se emite cuando se crea una nueva cita en estado SOLICITADA.
 */
export class CitaSolicitada {
  constructor(
    readonly citaId: string,
    readonly pacienteId: string,
    readonly medicoId: string,
    readonly ocurrioEn: Date = new Date(),
  ) {}
}
