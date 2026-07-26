import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CITA_REPOSITORY } from '../domain/ports/cita-repository.port';
import type { CitaRepositoryPort } from '../domain/ports/cita-repository.port';
import { Cita } from '../domain/cita.entity';
import { RangoHorario } from '../domain/value-objects/rango-horario.vo';
import { MedicoNoDisponibleError } from '../domain/errors/medico-no-disponible.error';
import { PacienteYaTieneCitaError } from '../domain/errors/paciente-ya-tiene-cita.error';

export interface SolicitarCitaCommand {
  pacienteId: string;
  medicoId: string;
  inicioRango: Date;
  finRango: Date;
  motivoConsulta?: string;
}

/**
 * Caso de uso: SolicitarCitaUseCase
 *
 * Orquesta la solicitud de una nueva cita:
 * 1. Construye el RangoHorario (valida que inicio < fin).
 * 2. Verifica que el médico no tenga otra cita activa en ese rango (solapamiento).
 * 3. Verifica que el paciente no tenga otra cita activa en ese rango (solapamiento).
 * 4. Crea el agregado Cita y persiste.
 * 5. Publica eventos acumulados al EventBus.
 *
 * Las validaciones de solapamiento (pasos 2 y 3) se realizan aquí, NO dentro del
 * agregado Cita, porque requieren consultar otras citas existentes vía el repositorio.
 * El agregado no tiene visibilidad de otros agregados — solo conoce sus propios datos.
 */
@Injectable()
export class SolicitarCitaUseCase {
  constructor(
    @Inject(CITA_REPOSITORY)
    private readonly citaRepository: CitaRepositoryPort,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async ejecutar(command: SolicitarCitaCommand): Promise<Cita> {
    const rangoHorario = new RangoHorario(
      command.inicioRango,
      command.finRango,
    );

    // Verificar disponibilidad del médico (fail-fast: se chequea primero)
    const medicoOcupado = await this.citaRepository.existeSolapamientoParaMedico(
      command.medicoId,
      rangoHorario,
    );
    if (medicoOcupado) {
      throw new MedicoNoDisponibleError(
        command.medicoId,
        rangoHorario.inicio,
        rangoHorario.fin,
      );
    }

    // Verificar que el paciente no tenga otra cita en el mismo rango
    const pacienteOcupado = await this.citaRepository.existeSolapamientoParaPaciente(
      command.pacienteId,
      rangoHorario,
    );
    if (pacienteOcupado) {
      throw new PacienteYaTieneCitaError(
        command.pacienteId,
        rangoHorario.inicio,
        rangoHorario.fin,
      );
    }

    const cita = Cita.solicitar({
      pacienteId: command.pacienteId,
      medicoId: command.medicoId,
      rangoHorario,
      motivoConsulta: command.motivoConsulta,
    });

    await this.citaRepository.guardar(cita);

    // Publicar eventos DESPUÉS de persistir
    cita
      .liberarEventos()
      .forEach((evento) =>
        this.eventEmitter.emit(evento.constructor.name, evento),
      );

    return cita;
  }
}

