import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EstadoDeFactura } from '../../domain/factura.entity';

/**
 * Entidad TypeORM: FacturaOrmEntity
 * Tabla 'facturas'. Dinero se persiste como dos columnas (monto + moneda).
 */
@Entity({ name: 'facturas' })
export class FacturaOrmEntity {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ name: 'cita_id', type: 'uuid' })
  citaId: string;

  @Column({ name: 'paciente_id', type: 'uuid' })
  pacienteId: string;

  @Column({ name: 'medico_id', type: 'uuid' })
  medicoId: string;

  @Column({ name: 'total_monto', type: 'decimal', precision: 12, scale: 2 })
  totalMonto: number;

  @Column({ name: 'total_moneda', type: 'varchar', length: 3 })
  totalMoneda: string;

  @Column({ type: 'enum', enum: EstadoDeFactura })
  estado: EstadoDeFactura;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
