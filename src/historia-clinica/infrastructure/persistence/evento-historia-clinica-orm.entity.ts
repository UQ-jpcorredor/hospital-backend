import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * Entidad TypeORM: EventoHistoriaClinicaOrmEntity
 *
 * Tabla `eventos_historia_clinica` — Event Store simple basado en JSON.
 * Cada fila representa un evento inmutable del stream de una HistoriaClinica.
 *
 * Columnas:
 * - id           UUID autogenerado (PK de la fila en la tabla)
 * - agregado_id  id de la HistoriaClinica a la que pertenece este evento
 * - tipo_evento  nombre de la clase del evento (para deserialización)
 * - payload      contenido del evento en JSON
 * - version      posición del evento dentro del stream del agregado (1-based)
 * - ocurrio_en   timestamp de cuando ocurrió el evento
 */
@Entity({ name: 'eventos_historia_clinica' })
export class EventoHistoriaClinicaOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'agregado_id', type: 'uuid' })
  agregadoId: string;

  @Column({ name: 'tipo_evento', type: 'varchar', length: 100 })
  tipoEvento: string;

  @Column({ type: 'jsonb' })
  payload: Record<string, unknown>;

  @Column({ type: 'int' })
  version: number;

  @CreateDateColumn({ name: 'ocurrio_en' })
  ocurrioEn: Date;
}
