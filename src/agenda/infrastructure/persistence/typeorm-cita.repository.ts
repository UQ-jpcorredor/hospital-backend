import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CitaRepositoryPort } from '../../domain/ports/cita-repository.port';
import { Cita, EstadoDeCita } from '../../domain/cita.entity';
import { RangoHorario } from '../../domain/value-objects/rango-horario.vo';
import { CitaOrmEntity } from './cita-orm.entity';
import { CitaMapper } from './cita.mapper';

/** Estados que bloquean disponibilidad — excluye CANCELADA y ATENDIDA. */
const ESTADOS_ACTIVOS = [EstadoDeCita.SOLICITADA, EstadoDeCita.CONFIRMADA];

@Injectable()
export class TypeOrmCitaRepository implements CitaRepositoryPort {
  constructor(
    @InjectRepository(CitaOrmEntity)
    private readonly orm: Repository<CitaOrmEntity>,
  ) {}

  async guardar(cita: Cita): Promise<void> {
    await this.orm.save(CitaMapper.toOrm(cita));
  }

  async buscarPorId(id: string): Promise<Cita | null> {
    const entidad = await this.orm.findOne({ where: { id } });
    return entidad ? CitaMapper.toDomain(entidad) : null;
  }

  async listar(): Promise<Cita[]> {
    const entidades = await this.orm.find();
    return entidades.map(CitaMapper.toDomain);
  }

  /**
   * Verifica solapamiento para un médico.
   * Condición de solapamiento: rango_inicio < :fin AND rango_fin > :inicio
   * Solo considera citas en estados activos (SOLICITADA, CONFIRMADA).
   */
  async existeSolapamientoParaMedico(
    medicoId: string,
    rango: RangoHorario,
  ): Promise<boolean> {
    const count = await this.orm
      .createQueryBuilder('cita')
      .where('cita.medico_id = :medicoId', { medicoId })
      .andWhere('cita.estado IN (:...estados)', { estados: ESTADOS_ACTIVOS })
      .andWhere('cita.rango_inicio < :fin', { fin: rango.fin })
      .andWhere('cita.rango_fin > :inicio', { inicio: rango.inicio })
      .getCount();
    return count > 0;
  }

  /**
   * Verifica solapamiento para un paciente.
   * Misma lógica de solapamiento de intervalos que el método anterior.
   */
  async existeSolapamientoParaPaciente(
    pacienteId: string,
    rango: RangoHorario,
  ): Promise<boolean> {
    const count = await this.orm
      .createQueryBuilder('cita')
      .where('cita.paciente_id = :pacienteId', { pacienteId })
      .andWhere('cita.estado IN (:...estados)', { estados: ESTADOS_ACTIVOS })
      .andWhere('cita.rango_inicio < :fin', { fin: rango.fin })
      .andWhere('cita.rango_fin > :inicio', { inicio: rango.inicio })
      .getCount();
    return count > 0;
  }
}

