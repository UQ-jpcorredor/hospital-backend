import { Medico } from '../../domain/medico.entity';
import { NumeroDocumento } from '../../domain/value-objects/numero-documento.vo';
import { MedicoOrmEntity } from './medico-orm.entity';

/**
 * Mapper: MedicoMapper
 *
 * Único lugar que conoce tanto la entidad de dominio (Medico) como
 * el modelo de persistencia (MedicoOrmEntity). Traduce en ambas direcciones.
 */
export class MedicoMapper {
  /**
   * Transforma una fila de la BD en un Aggregate Root de dominio.
   * Usa Medico.reconstruir() para no generar eventos.
   */
  static toDomain(orm: MedicoOrmEntity): Medico {
    return Medico.reconstruir({
      id: orm.id,
      nombre: orm.nombre,
      numeroDocumento: new NumeroDocumento(orm.numeroDocumento),
      especialidad: orm.especialidad,
      numeroRegistroMedico: orm.numeroRegistroMedico,
    });
  }

  /**
   * Transforma un Aggregate Root de dominio en la entidad de persistencia.
   */
  static toOrm(dominio: Medico): MedicoOrmEntity {
    const orm = new MedicoOrmEntity();
    orm.id = dominio.id;
    orm.nombre = dominio.nombre;
    orm.numeroDocumento = dominio.numeroDocumento.valor;
    orm.especialidad = dominio.especialidad;
    orm.numeroRegistroMedico = dominio.numeroRegistroMedico;
    return orm;
  }
}
