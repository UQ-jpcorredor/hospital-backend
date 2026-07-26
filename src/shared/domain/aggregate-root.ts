/**
 * Clase base para todos los Aggregate Roots del sistema.
 * Gestiona la colección de eventos de dominio pendientes de publicar.
 * El caso de uso llama a liberarEventos() para obtenerlos y publicarlos
 * al EventBus después de persistir el agregado.
 *
 * Solo Paciente, Medico, Cita y Factura extienden esta clase directamente.
 * HistoriaClinica usa Event Sourcing y maneja sus eventos de forma distinta.
 */
export abstract class AggregateRoot {
  private readonly _eventos: object[] = [];

  /**
   * Registra un evento de dominio generado por el agregado.
   * Llamar dentro de los métodos del agregado al ocurrir un cambio relevante.
   */
  protected agregarEvento(evento: object): void {
    this._eventos.push(evento);
  }

  /**
   * Retorna todos los eventos pendientes y limpia la colección interna.
   * El caso de uso los publica al EventBus tras persistir el agregado.
   */
  liberarEventos(): object[] {
    const eventos = [...this._eventos];
    this._eventos.length = 0;
    return eventos;
  }
}
