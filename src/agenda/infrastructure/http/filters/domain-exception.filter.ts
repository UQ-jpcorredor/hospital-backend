import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import { CitaNoEncontradaError } from '../../../domain/errors/cita-no-encontrada.error';
import { TransicionDeEstadoInvalidaError } from '../../../domain/errors/transicion-de-estado-invalida.error';
import { MedicoNoDisponibleError } from '../../../domain/errors/medico-no-disponible.error';
import { PacienteYaTieneCitaError } from '../../../domain/errors/paciente-ya-tiene-cita.error';

/**
 * Filtro de excepciones de dominio del bounded context Agenda.
 * - CitaNoEncontradaError             → 404
 * - TransicionDeEstadoInvalidaError   → 409
 * - MedicoNoDisponibleError           → 409
 * - PacienteYaTieneCitaError          → 409
 * - Cualquier otro DomainError        → 400
 */
@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: DomainError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = this.resolverStatus(exception);
    this.logger.warn(`[${exception.name}]: ${exception.message}`);
    response.status(status).json({
      statusCode: status,
      error: exception.name,
      mensaje: exception.message,
    });
  }

  private resolverStatus(exception: DomainError): HttpStatus {
    if (exception instanceof CitaNoEncontradaError) return HttpStatus.NOT_FOUND;
    if (exception instanceof TransicionDeEstadoInvalidaError) return HttpStatus.CONFLICT;
    if (exception instanceof MedicoNoDisponibleError) return HttpStatus.CONFLICT;
    if (exception instanceof PacienteYaTieneCitaError) return HttpStatus.CONFLICT;
    return HttpStatus.BAD_REQUEST;
  }
}
