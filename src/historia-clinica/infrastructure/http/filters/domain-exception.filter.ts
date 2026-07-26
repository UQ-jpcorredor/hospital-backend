import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import { HistoriaClinicaNoEncontradaError } from '../../../domain/errors/historia-clinica-no-encontrada.error';
import { HistoriaClinicaYaExisteError } from '../../../domain/errors/historia-clinica-ya-existe.error';

/**
 * Filtro de excepciones de dominio del bounded context Historia Clínica.
 * - HistoriaClinicaNoEncontradaError → 404
 * - HistoriaClinicaYaExisteError     → 409
 * - Cualquier otro DomainError       → 400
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
    if (exception instanceof HistoriaClinicaNoEncontradaError) return HttpStatus.NOT_FOUND;
    if (exception instanceof HistoriaClinicaYaExisteError) return HttpStatus.CONFLICT;
    return HttpStatus.BAD_REQUEST;
  }
}
