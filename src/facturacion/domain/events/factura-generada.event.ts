/**
 * Evento de dominio: FacturaGenerada
 * Se emite cuando el sistema crea una Factura automáticamente al atender una cita.
 */
export class FacturaGenerada {
  constructor(
    readonly facturaId: string,
    readonly citaId: string,
    readonly pacienteId: string,
    readonly total: number,
    readonly moneda: string,
    readonly ocurrioEn: Date = new Date(),
  ) {}
}
