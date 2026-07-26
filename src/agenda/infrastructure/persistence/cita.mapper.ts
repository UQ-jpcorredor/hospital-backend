import { Cita } from '../../domain/cita.entity';
import { RangoHorario } from '../../domain/value-objects/rango-horario.vo';
import { CitaOrmEntity } from './cita-orm.entity';

export class CitaMapper {
  static toDomain(orm: CitaOrmEntity): Cita {
    return Cita.reconstruir({
      id: orm.id,
      pacienteId: orm.pacienteId,
      medicoId: orm.medicoId,
      rangoHorario: new RangoHorario(
        new Date(orm.rangoInicio),
        new Date(orm.rangoFin),
      ),
      estado: orm.estado,
      motivoConsulta: orm.motivoConsulta ?? undefined,
    });
  }

  static toOrm(dominio: Cita): CitaOrmEntity {
    const orm = new CitaOrmEntity();
    orm.id = dominio.id;
    orm.pacienteId = dominio.pacienteId;
    orm.medicoId = dominio.medicoId;
    orm.rangoInicio = dominio.rangoHorario.inicio;
    orm.rangoFin = dominio.rangoHorario.fin;
    orm.estado = dominio.estado;
    orm.motivoConsulta = dominio.motivoConsulta ?? null;
    return orm;
  }
}
