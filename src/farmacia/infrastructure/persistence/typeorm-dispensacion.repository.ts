import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DispensacionRepositoryPort } from '../../domain/ports/dispensacion-repository.port';
import { Dispensacion } from '../../domain/dispensacion.entity';
import { DispensacionOrmEntity } from './dispensacion-orm.entity';
import { DispensacionMapper } from './dispensacion.mapper';

@Injectable()
export class TypeOrmDispensacionRepository implements DispensacionRepositoryPort {
  constructor(
    @InjectRepository(DispensacionOrmEntity)
    private readonly orm: Repository<DispensacionOrmEntity>,
  ) {}

  async guardar(dispensacion: Dispensacion): Promise<void> {
    await this.orm.save(DispensacionMapper.toOrm(dispensacion));
  }

  async buscarPorId(id: string): Promise<Dispensacion | null> {
    const entidad = await this.orm.findOne({ where: { id } });
    return entidad ? DispensacionMapper.toDomain(entidad) : null;
  }

  async listar(): Promise<Dispensacion[]> {
    return (await this.orm.find()).map(DispensacionMapper.toDomain);
  }
}
