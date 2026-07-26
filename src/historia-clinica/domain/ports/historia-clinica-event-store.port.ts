/**
 * Puerto de salida: HistoriaClinicaEventStorePort
 *
 * Contrato para el Event Store de HistoriaClinica.
 * A diferencia de un repositorio convencional (que guarda/devuelve el agregado),
 * este puerto trabaja con el stream de eventos crudo.
 *
 * NO existe un guardar(historiaClinica) aquí — se guardan EVENTOS, no estado.
 */
export interface HistoriaClinicaEventStorePort {
  /**
   * Persiste los nuevos eventos pendientes en la tabla de eventos.
   * @param historiaClinicaId  id del agregado al que pertenecen los eventos
   * @param eventos            lista de nuevos eventos a persistir
   * @param versionEsperada    versión del agregado antes de aplicar los nuevos eventos
   *                           (para detección optimista de conflictos)
   */
  guardarEventos(
    historiaClinicaId: string,
    eventos: unknown[],
    versionEsperada: number,
  ): Promise<void>;

  /**
   * Obtiene todos los eventos del stream de una HistoriaClinica, en orden cronológico.
   * Retorna lista vacía si el id no tiene eventos (historia no creada aún).
   */
  obtenerEventos(historiaClinicaId: string): Promise<unknown[]>;
}

export const HISTORIA_CLINICA_EVENT_STORE = Symbol('HISTORIA_CLINICA_EVENT_STORE');
