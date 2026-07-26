/**
 * Evento de dominio: CitaAtendida
 *
 * Se emite cuando una cita pasa a estado ATENDIDA.
 * Es el evento consumido por Facturación para marcar la factura como ejecutable,
 * y potencialmente por Historia Clínica para permitir la carga de la entrada clínica.
 */
export class CitaAtendida {
  constructor(
    readonly citaId: string,
    readonly pacienteId: string,
    readonly medicoId: string,
    readonly ocurrioEn: Date = new Date(),
  ) {}
}
