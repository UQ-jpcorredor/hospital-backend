import { Dispensacion } from '../../domain/dispensacion.entity';
import { DispensacionOrmEntity } from './dispensacion-orm.entity';

export class DispensacionMapper {
  static toDomain(orm: DispensacionOrmEntity): Dispensacion {
    return Dispensacion.reconstruir({
      id: orm.id,
      historiaClinicaId: orm.historiaClinicaId,
      pacienteId: orm.pacienteId,
      medicoId: orm.medicoId,
      receta: orm.receta,
      estado: orm.estado,
      fechaCreacion: new Date(orm.fechaCreacion),
    });
  }

  static toOrm(dominio: Dispensacion): DispensacionOrmEntity {
    const orm = new DispensacionOrmEntity();
    orm.id = dominio.id;
    orm.historiaClinicaId = dominio.historiaClinicaId;
    orm.pacienteId = dominio.pacienteId;
    orm.medicoId = dominio.medicoId;
    orm.receta = dominio.receta;
    orm.estado = dominio.estado;
    orm.fechaCreacion = dominio.fechaCreacion;
    return orm;
  }
}
