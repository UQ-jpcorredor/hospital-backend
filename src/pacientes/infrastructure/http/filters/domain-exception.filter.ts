import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import { PacienteYaRegistradoError } from '../../../domain/errors/paciente-ya-registrado.error';
import { PacienteNoEncontradoError } from '../../../domain/errors/paciente-no-encontrado.error';

/**
 * Filtro de excepciones: DomainExceptionFilter
 *
 * Intercepta errores de dominio (subclases de DomainError) y los traduce
 * a respuestas HTTP con el código apropiado. Evita que los errores de
 * negocio se filtren como 500 genéricos.
 *
 * Mapa de errores → códigos HTTP:
 * - PacienteNoEncontradoError → 404 Not Found
 * - PacienteYaRegistradoError → 409 Conflict
 * - Cualquier otro DomainError → 400 Bad Request
 */
@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: DomainError, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status = this.resolverStatus(exception);

    this.logger.warn(
      `Error de dominio [${exception.name}]: ${exception.message}`,
    );

    response.status(status).json({
      statusCode: status,
      error: exception.name,
      mensaje: exception.message,
    });
  }

  private resolverStatus(exception: DomainError): HttpStatus {
    if (exception instanceof PacienteNoEncontradoError) {
      return HttpStatus.NOT_FOUND;
    }
    if (exception instanceof PacienteYaRegistradoError) {
      return HttpStatus.CONFLICT;
    }
    return HttpStatus.BAD_REQUEST;
  }
}
