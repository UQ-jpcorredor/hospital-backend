/**
 * Evento de dominio: MedicoRegistrado
 *
 * Se emite cuando un nuevo Médico es registrado exitosamente en el sistema.
 */
export class MedicoRegistrado {
  static readonly NOMBRE = 'medico.registrado';

  constructor(
    readonly medicoId: string,
    readonly nombre: string,
    readonly numeroDocumento: string,
    readonly especialidad: string,
  ) {}
}
