import { Paciente } from '../paciente.entity';

/**
 * Puerto de salida (driven port) del repositorio de Pacientes.
 *
 * Define el contrato que el dominio necesita del exterior para persistir
 * y recuperar el Aggregate Root Paciente. La implementación concreta
 * (TypeOrmPacienteRepository) vive en infrastructure/persistence/.
 *
 * Este puerto solo opera sobre el Aggregate Root completo — nunca sobre
 * partes internas del agregado (regla del Repository Pattern).
 */
export interface PacienteRepositoryPort {
  /** Persiste un nuevo paciente o actualiza uno existente. */
  guardar(paciente: Paciente): Promise<void>;

  /** Retorna el paciente con el id dado, o null si no existe. */
  buscarPorId(id: string): Promise<Paciente | null>;

  /**
   * Retorna el paciente con el número de documento dado, o null si no existe.
   * Usado para verificar duplicados en el caso de uso de registro.
   */
  buscarPorDocumento(numeroDocumento: string): Promise<Paciente | null>;

  /** Retorna todos los pacientes registrados. */
  listar(): Promise<Paciente[]>;
}

/** Token de inyección de dependencias para PacienteRepositoryPort. */
export const PACIENTE_REPOSITORY = Symbol('PACIENTE_REPOSITORY');
