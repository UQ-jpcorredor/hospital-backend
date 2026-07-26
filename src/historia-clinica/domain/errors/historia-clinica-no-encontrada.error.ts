import { DomainError } from '../../../shared/domain/domain-error';

export class HistoriaClinicaNoEncontradaError extends DomainError {
  constructor(pacienteId: string) {
    super(`No existe una historia clínica para el paciente "${pacienteId}".`);
  }
}
