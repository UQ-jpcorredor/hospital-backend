import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicoRepositoryPort } from '../../domain/ports/medico-repository.port';
import { Medico } from '../../domain/medico.entity';
import { MedicoOrmEntity } from './medico-orm.entity';
import { MedicoMapper } from './medico.mapper';

/**
 * Adaptador de persistencia: TypeOrmMedicoRepository
 *
 * Implementa MedicoRepositoryPort usando TypeORM y PostgreSQL.
 * Los casos de uso solo conocen la interfaz del puerto, nunca esta clase.
 */
@Injectable()
export class TypeOrmMedicoRepository implements MedicoRepositoryPort {
  constructor(
    @InjectRepository(MedicoOrmEntity)
    private readonly orm: Repository<MedicoOrmEntity>,
  ) {}

  async guardar(medico: Medico): Promise<void> {
    const entidad = MedicoMapper.toOrm(medico);
    await this.orm.save(entidad);
  }

  async buscarPorId(id: string): Promise<Medico | null> {
    const entidad = await this.orm.findOne({ where: { id } });
    return entidad ? MedicoMapper.toDomain(entidad) : null;
  }

  async buscarPorDocumento(numeroDocumento: string): Promise<Medico | null> {
    const entidad = await this.orm.findOne({ where: { numeroDocumento } });
    return entidad ? MedicoMapper.toDomain(entidad) : null;
  }

  async listar(): Promise<Medico[]> {
    const entidades = await this.orm.find();
    return entidades.map(MedicoMapper.toDomain);
  }
}
