import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PACIENTE_REPOSITORY } from '../domain/ports/paciente-repository.port';
import type { PacienteRepositoryPort } from '../domain/ports/paciente-repository.port';
import { Paciente, TipoAfiliacion } from '../domain/paciente.entity';
import { NumeroDocumento } from '../domain/value-objects/numero-documento.vo';
import { Direccion } from '../domain/value-objects/direccion.vo';
import { PacienteYaRegistradoError } from '../domain/errors/paciente-ya-registrado.error';
import { PacienteRegistrado } from '../domain/events/paciente-registrado.event';

/**
 * DTO interno del caso de uso.
 * Recibe datos ya validados en forma (por el RequestDto de infraestructura).
 */
export interface RegistrarPacienteCommand {
  nombre: string;
  numeroDocumento: string;
  fechaNacimiento: Date;
  tipoAfiliacion: TipoAfiliacion;
  telefono?: string;
  direccion?: { calle: string; ciudad: string };
}

/**
 * Caso de uso: RegistrarPacienteUseCase
 *
 * Orquesta el registro de un nuevo paciente:
 * 1. Verifica que el número de documento no esté duplicado (regla de negocio).
 * 2. Crea el agregado Paciente via su factory method.
 * 3. Persiste el agregado.
 * 4. Publica los eventos de dominio generados por el agregado.
 *
 * La lógica de negocio (unicidad del documento) se verifica aquí porque
 * requiere consultar el repositorio — el agregado solo valida invariantes
 * que puede verificar por sí mismo sin I/O.
 */
@Injectable()
export class RegistrarPacienteUseCase {
  constructor(
    @Inject(PACIENTE_REPOSITORY)
    private readonly pacienteRepository: PacienteRepositoryPort,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async ejecutar(command: RegistrarPacienteCommand): Promise<Paciente> {
    const numeroDocumento = new NumeroDocumento(command.numeroDocumento);

    // Verificar unicidad del documento (regla de negocio del contexto Pacientes)
    const existente =
      await this.pacienteRepository.buscarPorDocumento(
        numeroDocumento.valor,
      );
    if (existente) {
      throw new PacienteYaRegistradoError(numeroDocumento.valor);
    }

    const direccion = command.direccion
      ? new Direccion(command.direccion.calle, command.direccion.ciudad)
      : undefined;

    const paciente = Paciente.crear({
      nombre: command.nombre,
      numeroDocumento,
      fechaNacimiento: command.fechaNacimiento,
      tipoAfiliacion: command.tipoAfiliacion,
      telefono: command.telefono,
      direccion,
    });

    await this.pacienteRepository.guardar(paciente);

    // Publicar eventos pendientes al bus tras persistir (orden garantizado)
    const eventos = paciente.liberarEventos();
    for (const evento of eventos) {
      if (evento instanceof PacienteRegistrado) {
        this.eventEmitter.emit(PacienteRegistrado.NOMBRE, evento);
      }
    }

    return paciente;
  }
}
