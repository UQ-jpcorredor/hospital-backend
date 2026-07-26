import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EstadoDeCita } from '../../domain/cita.entity';

/**
 * Entidad TypeORM: CitaOrmEntity
 *
 * Modelo de persistencia para la tabla 'citas'.
 * RangoHorario se persiste como dos columnas timestamp.
 */
@Entity({ name: 'citas' })
export class CitaOrmEntity {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ name: 'paciente_id', type: 'uuid' })
  pacienteId: string;

  @Column({ name: 'medico_id', type: 'uuid' })
  medicoId: string;

  @Column({ name: 'rango_inicio', type: 'timestamptz' })
  rangoInicio: Date;

  @Column({ name: 'rango_fin', type: 'timestamptz' })
  rangoFin: Date;

  @Column({ type: 'enum', enum: EstadoDeCita })
  estado: EstadoDeCita;

  @Column({ name: 'motivo_consulta', type: 'varchar', length: 500, nullable: true })
  motivoConsulta: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
