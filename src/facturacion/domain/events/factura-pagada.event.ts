/**
 * Evento de dominio: FacturaPagada
 * Se emite cuando una Factura pasa a estado PAGADA.
 */
export class FacturaPagada {
  constructor(
    readonly facturaId: string,
    readonly pacienteId: string,
    readonly ocurrioEn: Date = new Date(),
  ) {}
}
