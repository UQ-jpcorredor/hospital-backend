/**
 * Evento de dominio (Event Sourcing): HistoriaClinicaCreada
 *
 * Primer evento del stream de una HistoriaClinica. Inicializa el agregado.
 * Tipo de evento para la tabla: "HistoriaClinicaCreada"
 */
export class HistoriaClinicaCreada {
  constructor(
    readonly historiaClinicaId: string,
    readonly pacienteId: string,
    readonly ocurrioEn: Date = new Date(),
  ) {}
}
