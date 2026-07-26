import { Medico } from '../medico.entity';

/**
 * Puerto de salida (driven port) del repositorio de Médicos.
 *
 * Define el contrato que el dominio necesita para persistir y recuperar
 * el Aggregate Root Medico. La implementación concreta vive en infrastructure/.
 */
export interface MedicoRepositoryPort {
  /** Persiste un nuevo médico o actualiza uno existente. */
  guardar(medico: Medico): Promise<void>;

  /** Retorna el médico con el id dado, o null si no existe. */
  buscarPorId(id: string): Promise<Medico | null>;

  /**
   * Retorna el médico con el número de documento dado, o null si no existe.
   * Usado para verificar duplicados en el caso de uso de registro.
   */
  buscarPorDocumento(numeroDocumento: string): Promise<Medico | null>;

  /** Retorna todos los médicos registrados. */
  listar(): Promise<Medico[]>;
}

/** Token de inyección de dependencias para MedicoRepositoryPort. */
export const MEDICO_REPOSITORY = Symbol('MEDICO_REPOSITORY');
