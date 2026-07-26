import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistoriaClinicaEventStorePort } from '../../domain/ports/historia-clinica-event-store.port';
import { EventoHistoriaClinicaOrmEntity } from './evento-historia-clinica-orm.entity';
import { HistoriaClinicaEventSerializer } from './historia-clinica-event.serializer';

/**
 * Adaptador de persistencia: TypeOrmHistoriaClinicaEventStore
 *
 * Implementa HistoriaClinicaEventStorePort usando TypeORM y la tabla
 * `eventos_historia_clinica`. Cada fila es un evento inmutable.
 *
 * La versión de cada evento se calcula como: versionEsperada + posición en el lote.
 * Esto permite detectar conflictos de concurrencia optimista en el futuro
 * (comparando la mayor versión existente con versionEsperada antes de insertar).
 */
@Injectable()
export class TypeOrmHistoriaClinicaEventStore
  implements HistoriaClinicaEventStorePort
{
  constructor(
    @InjectRepository(EventoHistoriaClinicaOrmEntity)
    private readonly orm: Repository<EventoHistoriaClinicaOrmEntity>,
  ) {}

  async guardarEventos(
    historiaClinicaId: string,
    eventos: unknown[],
    versionEsperada: number,
  ): Promise<void> {
    const entidades = eventos.map((evento, index) => {
      const { tipoEvento, payload } = HistoriaClinicaEventSerializer.serializar(evento);
      const entidad = new EventoHistoriaClinicaOrmEntity();
      entidad.agregadoId = historiaClinicaId;
      entidad.tipoEvento = tipoEvento;
      entidad.payload = payload;
      entidad.version = versionEsperada + index + 1;
      return entidad;
    });
    await this.orm.save(entidades);
  }

  async obtenerEventos(historiaClinicaId: string): Promise<unknown[]> {
    const filas = await this.orm.find({
      where: { agregadoId: historiaClinicaId },
      order: { version: 'ASC' },
    });
    return filas.map((fila) =>
      HistoriaClinicaEventSerializer.deserializar(fila.tipoEvento, fila.payload),
    );
  }
}
