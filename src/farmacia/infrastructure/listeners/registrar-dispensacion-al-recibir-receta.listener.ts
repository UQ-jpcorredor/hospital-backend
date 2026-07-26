import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EntradaClinicaAgregada } from '../../../historia-clinica/domain/events/entrada-clinica-agregada.event';
import { RegistrarDispensacionUseCase } from '../../application/registrar-dispensacion.use-case';

/**
 * Listener: RegistrarDispensacionAlRecibirRecetaListener
 *
 * Reacciona al Domain Event `EntradaClinicaAgregada` emitido por Historia Clínica.
 * Solo actúa cuando el evento incluye una receta (campo `receta` no nulo).
 *
 * Desacoplamiento:
 * - Farmacia NO importa nada de Historia Clínica salvo la clase del evento.
 * - Historia Clínica NO sabe que Farmacia existe — solo publica el evento al bus
 *   cuando la entrada tiene receta (ver AgregarEntradaClinicaUseCase).
 *
 * Alcance mínimo acordado:
 * - Crea una Dispensacion en estado PENDIENTE.
 * - No valida stock ni inventario — fuera del alcance de hospital-domain.
 */
@Injectable()
export class RegistrarDispensacionAlRecibirRecetaListener {
  private readonly logger = new Logger(
    RegistrarDispensacionAlRecibirRecetaListener.name,
  );

  constructor(
    private readonly registrarDispensacion: RegistrarDispensacionUseCase,
  ) {}

  @OnEvent('EntradaClinicaAgregada')
  async manejar(evento: EntradaClinicaAgregada): Promise<void> {
    if (!evento.receta) return; // Solo procesamos entradas con receta

    this.logger.log(
      `EntradaClinicaAgregada con receta [historiaId=${evento.historiaClinicaId}] — registrando dispensación...`,
    );

    try {
      const dispensacion = await this.registrarDispensacion.ejecutar({
        historiaClinicaId: evento.historiaClinicaId,
        pacienteId: evento.pacienteId,
        medicoId: evento.medicoId,
        receta: evento.receta,
      });
      this.logger.log(
        `Dispensación registrada [id=${dispensacion.id}]`,
      );
    } catch (error) {
      this.logger.error(
        `Error al registrar dispensación para historia=${evento.historiaClinicaId}: ${error}`,
      );
    }
  }
}
