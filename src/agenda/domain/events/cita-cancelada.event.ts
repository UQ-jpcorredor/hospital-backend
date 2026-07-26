/**
 * Evento de dominio: CitaCancelada
 * Se emite cuando una cita pasa a estado CANCELADA.
 */
export class CitaCancelada {
  constructor(
    readonly citaId: string,
    readonly pacienteId: string,
    readonly medicoId: string,
    readonly ocurrioEn: Date = new Date(),
  ) {}
}
