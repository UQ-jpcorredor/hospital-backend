import { Factura } from '../factura.entity';

export interface FacturaRepositoryPort {
  guardar(factura: Factura): Promise<void>;
  buscarPorId(id: string): Promise<Factura | null>;
  listar(): Promise<Factura[]>;
}

export const FACTURA_REPOSITORY = Symbol('FACTURA_REPOSITORY');
