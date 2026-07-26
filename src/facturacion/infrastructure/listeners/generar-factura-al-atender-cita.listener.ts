import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CitaAtendida } from '../../../agenda/domain/events/cita-atendida.event';
import { GenerarFacturaUseCase } from '../../application/generar-factura.use-case';

/**
 * Listener: GenerarFacturaAlAtenderCitaListener
 *
 * Reacciona al Domain Event `CitaAtendida` emitido por el bounded context Agenda.
 * Cuando una cita se marca como atendida, genera automáticamente una factura
 * en estado PENDIENTE para el paciente.
 *
 * Desacoplamiento:
 * - Facturación NO importa nada de Agenda salvo la clase del evento (el contrato).
 * - Agenda NO sabe que Facturación existe — solo emite `CitaAtendida` al bus.
 * - La única conexión permitida entre BCs es el evento y su forma de datos
 *   (ver skill domain-events).
 *
 * Tarifa:
 * - Se usa un monto fijo (52_800 COP) como tarifa por consulta.
 * - En una implementación real, consultaría una tabla de tarifas.
 *   Ver decision-log para la justificación.
 */
@Injectable()
export class GenerarFacturaAlAtenderCitaListener {
  private readonly logger = new Logger(GenerarFacturaAlAtenderCitaListener.name);
  private static readonly TARIFA_CONSULTA_COP = 52_800;

  constructor(
    private readonly generarFactura: GenerarFacturaUseCase,
  ) {}

  @OnEvent('CitaAtendida')
  async manejar(evento: CitaAtendida): Promise<void> {
    this.logger.log(
      `CitaAtendida recibido [citaId=${evento.citaId}] — generando factura...`,
    );
    try {
      const factura = await this.generarFactura.ejecutar({
        citaId: evento.citaId,
        pacienteId: evento.pacienteId,
        medicoId: evento.medicoId,
        montoTotal: GenerarFacturaAlAtenderCitaListener.TARIFA_CONSULTA_COP,
        moneda: 'COP',
      });
      this.logger.log(
        `Factura generada [facturaId=${factura.id}] para citaId=${evento.citaId}`,
      );
    } catch (error) {
      this.logger.error(
        `Error al generar factura para citaId=${evento.citaId}: ${error}`,
      );
    }
  }
}
