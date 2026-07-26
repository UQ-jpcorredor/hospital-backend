import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import { FacturaNoEncontradaError } from '../../../domain/errors/factura-no-encontrada.error';
import { TransicionFacturaInvalidaError } from '../../../domain/errors/transicion-factura-invalida.error';

/**
 * Filtro de excepciones de dominio del bounded context Facturación.
 * - FacturaNoEncontradaError         → 404
 * - TransicionFacturaInvalidaError   → 409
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
    if (exception instanceof FacturaNoEncontradaError) return HttpStatus.NOT_FOUND;
    if (exception instanceof TransicionFacturaInvalidaError) return HttpStatus.CONFLICT;
    return HttpStatus.BAD_REQUEST;
  }
}
