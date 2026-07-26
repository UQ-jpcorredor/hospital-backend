import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PacienteRepositoryPort } from '../../domain/ports/paciente-repository.port';
import { Paciente } from '../../domain/paciente.entity';
import { PacienteOrmEntity } from './paciente-orm.entity';
import { PacienteMapper } from './paciente.mapper';

/**
 * Adaptador de persistencia: TypeOrmPacienteRepository
 *
 * Implementa PacienteRepositoryPort usando TypeORM y PostgreSQL.
 * Es el único lugar fuera del Mapper que conoce PacienteOrmEntity.
 * Los casos de uso solo conocen la interfaz del puerto — nunca esta clase.
 */
@Injectable()
export class TypeOrmPacienteRepository implements PacienteRepositoryPort {
  constructor(
    @InjectRepository(PacienteOrmEntity)
    private readonly orm: Repository<PacienteOrmEntity>,
  ) {}

  async guardar(paciente: Paciente): Promise<void> {
    const entidad = PacienteMapper.toOrm(paciente);
    await this.orm.save(entidad);
  }

  async buscarPorId(id: string): Promise<Paciente | null> {
    const entidad = await this.orm.findOne({ where: { id } });
    return entidad ? PacienteMapper.toDomain(entidad) : null;
  }

  async buscarPorDocumento(numeroDocumento: string): Promise<Paciente | null> {
    const entidad = await this.orm.findOne({ where: { numeroDocumento } });
    return entidad ? PacienteMapper.toDomain(entidad) : null;
  }

  async listar(): Promise<Paciente[]> {
    const entidades = await this.orm.find();
    return entidades.map(PacienteMapper.toDomain);
  }
}
