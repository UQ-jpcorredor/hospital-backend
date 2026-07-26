/**
 * Evento de dominio: CitaConfirmada
 *
 * Se emite cuando una cita pasa de SOLICITADA a CONFIRMADA.
 * Es el evento clave consumido por Facturación para generar la factura.
 */
export class CitaConfirmada {
  constructor(
    readonly citaId: string,
    readonly pacienteId: string,
    readonly medicoId: string,
    readonly ocurrioEn: Date = new Date(),
  ) {}
}
