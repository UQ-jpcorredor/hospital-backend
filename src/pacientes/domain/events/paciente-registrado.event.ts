/**
 * Evento de dominio: PacienteRegistrado
 *
 * Se emite cuando un nuevo Paciente es registrado exitosamente en el sistema.
 * En el alcance actual ningún otro bounded context consume este evento,
 * pero se define para mantener la consistencia arquitectónica y permitir
 * extensión futura (ej. Agenda podría escucharlo para habilitar citas).
 */
export class PacienteRegistrado {
  /** Nombre del evento para el bus interno (patrón: dominio.entidad.accion) */
  static readonly NOMBRE = 'paciente.registrado';

  constructor(
    readonly pacienteId: string,
    readonly nombre: string,
    readonly numeroDocumento: string,
  ) {}
}
