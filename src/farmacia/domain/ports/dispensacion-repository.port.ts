import { Dispensacion } from '../dispensacion.entity';

export interface DispensacionRepositoryPort {
  guardar(dispensacion: Dispensacion): Promise<void>;
  buscarPorId(id: string): Promise<Dispensacion | null>;
  listar(): Promise<Dispensacion[]>;
}

export const DISPENSACION_REPOSITORY = Symbol('DISPENSACION_REPOSITORY');
