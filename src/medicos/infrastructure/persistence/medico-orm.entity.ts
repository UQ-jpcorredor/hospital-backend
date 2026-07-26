import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Entidad TypeORM: MedicoOrmEntity
 *
 * Modelo de persistencia para la tabla 'medicos'. Separada de la entidad
 * de dominio (Medico) para cumplir con Hexagonal Architecture.
 * La traducción entre ambas representaciones la realiza MedicoMapper.
 */
@Entity({ name: 'medicos' })
export class MedicoOrmEntity {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ type: 'varchar', length: 200 })
  nombre: string;

  @Column({ name: 'numero_documento', type: 'varchar', length: 10, unique: true })
  numeroDocumento: string;

  @Column({ type: 'varchar', length: 150 })
  especialidad: string;

  @Column({ name: 'numero_registro_medico', type: 'varchar', length: 50, unique: true })
  numeroRegistroMedico: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
