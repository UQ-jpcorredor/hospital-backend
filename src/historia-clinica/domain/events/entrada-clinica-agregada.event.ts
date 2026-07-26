/**
 * Evento de dominio (Event Sourcing): EntradaClinicaAgregada
 *
 * Se aplica cada vez que el médico agrega una nota clínica a la historia.
 * Tipo de evento para la tabla: "EntradaClinicaAgregada"
 *
 * También actúa como Domain Event hacia Farmacia si contiene receta
 * (ver skill domain-events). Se incluye pacienteId para que los contextos
 * receptores (Farmacia) no necesiten consultar HistoriaClinica.
 */
export class EntradaClinicaAgregada {
  constructor(
    readonly historiaClinicaId: string,
    readonly entradaId: string,
    readonly diagnostico: string,
    readonly notas: string,
    readonly medicoId: string,
    readonly receta: string | null,
    readonly ocurrioEn: Date = new Date(),
    readonly pacienteId: string = '',
  ) {}
}

