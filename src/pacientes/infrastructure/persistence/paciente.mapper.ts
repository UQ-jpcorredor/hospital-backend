import { Paciente } from '../../domain/paciente.entity';
import { NumeroDocumento } from '../../domain/value-objects/numero-documento.vo';
import { Direccion } from '../../domain/value-objects/direccion.vo';
import { PacienteOrmEntity } from './paciente-orm.entity';

/**
 * Mapper: PacienteMapper
 *
 * Único lugar del sistema que conoce tanto la entidad de dominio (Paciente)
 * como el modelo de persistencia (PacienteOrmEntity). Mantiene el dominio
 * libre de detalles de columnas/tipos SQL y permite que ambos evolucionen
 * de forma independiente.
 */
export class PacienteMapper {
  /**
   * Transforma una fila de la base de datos en un Aggregate Root de dominio.
   * Usa Paciente.reconstruir() para no generar eventos (el objeto ya existía).
   */
  static toDomain(orm: PacienteOrmEntity): Paciente {
    const direccion =
      orm.direccionCalle && orm.direccionCiudad
        ? new Direccion(orm.direccionCalle, orm.direccionCiudad)
        : undefined;

    return Paciente.reconstruir({
      id: orm.id,
      nombre: orm.nombre,
      numeroDocumento: new NumeroDocumento(orm.numeroDocumento),
      fechaNacimiento: new Date(orm.fechaNacimiento),
      tipoAfiliacion: orm.tipoAfiliacion,
      telefono: orm.telefono ?? undefined,
      direccion,
    });
  }

  /**
   * Transforma un Aggregate Root de dominio en la entidad de persistencia.
   * No incluye createdAt/updatedAt — TypeORM los gestiona automáticamente.
   */
  static toOrm(dominio: Paciente): PacienteOrmEntity {
    const orm = new PacienteOrmEntity();
    orm.id = dominio.id;
    orm.nombre = dominio.nombre;
    orm.numeroDocumento = dominio.numeroDocumento.valor;
    orm.fechaNacimiento = dominio.fechaNacimiento;
    orm.tipoAfiliacion = dominio.tipoAfiliacion;
    orm.telefono = dominio.telefono ?? null;
    orm.direccionCalle = dominio.direccion?.calle ?? null;
    orm.direccionCiudad = dominio.direccion?.ciudad ?? null;
    return orm;
  }
}
