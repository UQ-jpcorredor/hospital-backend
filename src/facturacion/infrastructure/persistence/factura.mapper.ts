import { Factura } from '../../domain/factura.entity';
import { Dinero } from '../../domain/value-objects/dinero.vo';
import { FacturaOrmEntity } from './factura-orm.entity';

export class FacturaMapper {
  static toDomain(orm: FacturaOrmEntity): Factura {
    return Factura.reconstruir({
      id: orm.id,
      citaId: orm.citaId,
      pacienteId: orm.pacienteId,
      medicoId: orm.medicoId,
      total: new Dinero(Number(orm.totalMonto), orm.totalMoneda),
      estado: orm.estado,
    });
  }

  static toOrm(dominio: Factura): FacturaOrmEntity {
    const orm = new FacturaOrmEntity();
    orm.id = dominio.id;
    orm.citaId = dominio.citaId;
    orm.pacienteId = dominio.pacienteId;
    orm.medicoId = dominio.medicoId;
    orm.totalMonto = dominio.total.monto;
    orm.totalMoneda = dominio.total.moneda;
    orm.estado = dominio.estado;
    return orm;
  }
}
