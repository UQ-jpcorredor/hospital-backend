import { Cita } from '../cita.entity';
import { RangoHorario } from '../value-objects/rango-horario.vo';

/**
 * Puerto de salida (driven port) del repositorio de Citas.
 */
export interface CitaRepositoryPort {
  guardar(cita: Cita): Promise<void>;
  buscarPorId(id: string): Promise<Cita | null>;
  listar(): Promise<Cita[]>;

  /**
   * Retorna true si el médico ya tiene una cita activa (SOLICITADA o CONFIRMADA)
   * cuyo rango horario se solapa con el rango dado.
   * Solapamiento: A.inicio < B.fin AND B.inicio < A.fin
   */
  existeSolapamientoParaMedico(
    medicoId: string,
    rango: RangoHorario,
  ): Promise<boolean>;

  /**
   * Retorna true si el paciente ya tiene una cita activa (SOLICITADA o CONFIRMADA)
   * cuyo rango horario se solapa con el rango dado.
   */
  existeSolapamientoParaPaciente(
    pacienteId: string,
    rango: RangoHorario,
  ): Promise<boolean>;
}

export const CITA_REPOSITORY = Symbol('CITA_REPOSITORY');

