import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EstadoDeDispensacion } from '../../domain/dispensacion.entity';

@Entity({ name: 'dispensaciones' })
export class DispensacionOrmEntity {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ name: 'historia_clinica_id', type: 'uuid' })
  historiaClinicaId: string;

  @Column({ name: 'paciente_id', type: 'uuid' })
  pacienteId: string;

  @Column({ name: 'medico_id', type: 'uuid' })
  medicoId: string;

  @Column({ type: 'text' })
  receta: string;

  @Column({ type: 'enum', enum: EstadoDeDispensacion })
  estado: EstadoDeDispensacion;

  @Column({ name: 'fecha_creacion', type: 'timestamptz' })
  fechaCreacion: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
