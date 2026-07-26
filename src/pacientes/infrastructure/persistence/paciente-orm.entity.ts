import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TipoAfiliacion } from '../../domain/paciente.entity';

/**
 * Entidad TypeORM: PacienteOrmEntity
 *
 * Modelo de persistencia para la tabla 'pacientes'. Es una clase separada
 * de la entidad de dominio (Paciente) para cumplir con Hexagonal Architecture:
 * el dominio no conoce TypeORM, y el esquema de base de datos puede cambiar
 * sin tocar una sola línea de lógica de negocio.
 *
 * La traducción entre ambas representaciones la realiza PacienteMapper.
 */
@Entity({ name: 'pacientes' })
export class PacienteOrmEntity {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ type: 'varchar', length: 200 })
  nombre: string;

  @Column({ name: 'numero_documento', type: 'varchar', length: 10, unique: true })
  numeroDocumento: string;

  @Column({ name: 'fecha_nacimiento', type: 'date' })
  fechaNacimiento: Date;

  @Column({
    name: 'tipo_afiliacion',
    type: 'enum',
    enum: TipoAfiliacion,
  })
  tipoAfiliacion: TipoAfiliacion;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefono: string | null;

  /** Dirección desnormalizada como dos columnas simples (alcance de prueba). */
  @Column({ name: 'direccion_calle', type: 'varchar', length: 200, nullable: true })
  direccionCalle: string | null;

  @Column({ name: 'direccion_ciudad', type: 'varchar', length: 100, nullable: true })
  direccionCiudad: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
