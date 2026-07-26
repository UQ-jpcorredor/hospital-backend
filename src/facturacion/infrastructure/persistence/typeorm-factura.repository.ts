import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FacturaRepositoryPort } from '../../domain/ports/factura-repository.port';
import { Factura } from '../../domain/factura.entity';
import { FacturaOrmEntity } from './factura-orm.entity';
import { FacturaMapper } from './factura.mapper';

@Injectable()
export class TypeOrmFacturaRepository implements FacturaRepositoryPort {
  constructor(
    @InjectRepository(FacturaOrmEntity)
    private readonly orm: Repository<FacturaOrmEntity>,
  ) {}

  async guardar(factura: Factura): Promise<void> {
    await this.orm.save(FacturaMapper.toOrm(factura));
  }

  async buscarPorId(id: string): Promise<Factura | null> {
    const entidad = await this.orm.findOne({ where: { id } });
    return entidad ? FacturaMapper.toDomain(entidad) : null;
  }

  async listar(): Promise<Factura[]> {
    return (await this.orm.find()).map(FacturaMapper.toDomain);
  }
}
