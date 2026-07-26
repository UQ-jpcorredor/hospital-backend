import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { MEDICO_REPOSITORY } from '../domain/ports/medico-repository.port';
import type { MedicoRepositoryPort } from '../domain/ports/medico-repository.port';
import { Medico } from '../domain/medico.entity';
import { NumeroDocumento } from '../domain/value-objects/numero-documento.vo';
import { MedicoYaRegistradoError } from '../domain/errors/medico-ya-registrado.error';
import { MedicoRegistrado } from '../domain/events/medico-registrado.event';

/**
 * Comando interno del caso de uso.
 */
export interface RegistrarMedicoCommand {
  nombre: string;
  numeroDocumento: string;
  especialidad: string;
  numeroRegistroMedico: string;
}

/**
 * Caso de uso: RegistrarMedicoUseCase
 *
 * Orquesta el registro de un nuevo médico:
 * 1. Verifica unicidad del número de documento (regla de negocio).
 * 2. Crea el agregado Medico via factory method.
 * 3. Persiste el agregado.
 * 4. Publica los eventos de dominio generados.
 */
@Injectable()
export class RegistrarMedicoUseCase {
  constructor(
    @Inject(MEDICO_REPOSITORY)
    private readonly medicoRepository: MedicoRepositoryPort,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async ejecutar(command: RegistrarMedicoCommand): Promise<Medico> {
    const numeroDocumento = new NumeroDocumento(command.numeroDocumento);

    const existente =
      await this.medicoRepository.buscarPorDocumento(numeroDocumento.valor);
    if (existente) {
      throw new MedicoYaRegistradoError(numeroDocumento.valor);
    }

    const medico = Medico.crear({
      nombre: command.nombre,
      numeroDocumento,
      especialidad: command.especialidad,
      numeroRegistroMedico: command.numeroRegistroMedico,
    });

    await this.medicoRepository.guardar(medico);

    const eventos = medico.liberarEventos();
    for (const evento of eventos) {
      if (evento instanceof MedicoRegistrado) {
        this.eventEmitter.emit(MedicoRegistrado.NOMBRE, evento);
      }
    }

    return medico;
  }
}
