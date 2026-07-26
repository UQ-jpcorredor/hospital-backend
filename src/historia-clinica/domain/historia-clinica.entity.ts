import { randomUUID } from 'crypto';
import { EntradaClinica } from './entrada-clinica.entity';
import { HistoriaClinicaCreada } from './events/historia-clinica-creada.event';
import { EntradaClinicaAgregada } from './events/entrada-clinica-agregada.event';

/**
 * Aggregate Root: HistoriaClinica (Event Sourcing)
 *
 * IMPORTANTE — Diferencia con los demás agregados del proyecto:
 *
 * - NO extiende AggregateRoot. Tiene su propio mecanismo de eventos pendientes
 *   (`eventosPendientes` / `liberarEventosPendientes()`), distinto de `liberarEventos()`.
 *
 * - El estado NUNCA se persiste directamente. El estado actual se reconstruye
 *   llamando a `HistoriaClinica.desdeEventos(stream)` y aplicando cada evento en orden.
 *
 * - Todo cambio de estado pasa por `aplicar(evento, esNuevo)`:
 *   - Si esNuevo = true  → evento nuevo, va a la tabla y al EventBus.
 *   - Si esNuevo = false → evento de reconstrucción, solo muta el estado.
 *
 * - `version` lleva la cuenta de cuántos eventos se han aplicado.
 *   Se usa para detección optimista de concurrencia al guardar.
 */
export class HistoriaClinica {
  private _id: string;
  private _pacienteId: string;
  private _entradas: EntradaClinica[] = [];
  private _version = 0;

  /** Eventos nuevos pendientes de persistencia. NO son los del stream histórico. */
  private eventosPendientes: unknown[] = [];

  /** Constructor privado — usar factory methods crear() o desdeEventos(). */
  private constructor() {}

  get id(): string { return this._id; }
  get pacienteId(): string { return this._pacienteId; }
  get entradas(): ReadonlyArray<EntradaClinica> { return [...this._entradas]; }
  get version(): number { return this._version; }

  // ─────────────────────────────────────────────
  // Factory methods
  // ─────────────────────────────────────────────

  /**
   * Crea una nueva HistoriaClinica generando el primer evento del stream.
   * El estado se aplica inmediatamente mediante `aplicar()`.
   */
  static crear(pacienteId: string): HistoriaClinica {
    const historia = new HistoriaClinica();
    historia.aplicar(
      new HistoriaClinicaCreada(randomUUID(), pacienteId),
      true,
    );
    return historia;
  }

  /**
   * Reconstruye el estado de una HistoriaClinica desde su stream de eventos.
   * Aplica cada evento en orden sin generar nuevos eventos pendientes.
   */
  static desdeEventos(eventos: unknown[]): HistoriaClinica {
    const historia = new HistoriaClinica();
    eventos.forEach((evento) => historia.aplicar(evento, false));
    return historia;
  }

  // ─────────────────────────────────────────────
  // Comandos de dominio
  // ─────────────────────────────────────────────

  /**
   * Agrega una nueva entrada clínica a la historia.
   * Genera un EntradaClinicaAgregada y lo aplica al estado local.
   *
   * @param diagnostico  diagnóstico del médico
   * @param notas        notas de evolución
   * @param medicoId     id del médico que hace la entrada
   * @param receta       texto de la receta, o null si no aplica
   */
  agregarEntrada(
    diagnostico: string,
    notas: string,
    medicoId: string,
    receta: string | null = null,
  ): void {
    if (!diagnostico || diagnostico.trim().length === 0) {
      throw new Error('El diagnóstico no puede estar vacío.');
    }
    this.aplicar(
      new EntradaClinicaAgregada(
        this._id,
        randomUUID(),
        diagnostico,
        notas,
        medicoId,
        receta,
        new Date(),
        this._pacienteId,
      ),
      true,

    );
  }

  // ─────────────────────────────────────────────
  // Mecanismo Event Sourcing interno
  // ─────────────────────────────────────────────

  /**
   * Punto central de mutación del estado.
   * Cada evento tiene su rama `if/else if` que muta los campos privados.
   *
   * @param evento  evento a aplicar
   * @param esNuevo true si es un evento nuevo (va a eventosPendientes),
   *                false si viene del stream histórico (solo reconstrucción)
   */
  private aplicar(evento: unknown, esNuevo: boolean): void {
    if (evento instanceof HistoriaClinicaCreada) {
      this._id = evento.historiaClinicaId;
      this._pacienteId = evento.pacienteId;
    } else if (evento instanceof EntradaClinicaAgregada) {
      this._entradas.push(EntradaClinica.desdeEvento(evento));
    }
    this._version++;
    if (esNuevo) this.eventosPendientes.push(evento);
  }

  /**
   * Retorna y vacía la lista de eventos pendientes de persistencia.
   * Debe llamarse DESPUÉS de guardarEventos() en el caso de uso.
   */
  liberarEventosPendientes(): unknown[] {
    const eventos = [...this.eventosPendientes];
    this.eventosPendientes = [];
    return eventos;
  }
}
