import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import { MedicoYaRegistradoError } from '../../../domain/errors/medico-ya-registrado.error';
import { MedicoNoEncontradoError } from '../../../domain/errors/medico-no-encontrado.error';

/**
 * Filtro de excepciones: DomainExceptionFilter (Médicos)
 *
 * Intercepta errores de dominio del bounded context Médicos y los traduce
 * a respuestas HTTP con el código apropiado.
 *
 * - MedicoNoEncontradoError  → 404 Not Found
 * - MedicoYaRegistradoError  → 409 Conflict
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
    if (exception instanceof MedicoNoEncontradoError) {
      return HttpStatus.NOT_FOUND;
    }
    if (exception instanceof MedicoYaRegistradoError) {
      return HttpStatus.CONFLICT;
    }
    return HttpStatus.BAD_REQUEST;
  }
}
