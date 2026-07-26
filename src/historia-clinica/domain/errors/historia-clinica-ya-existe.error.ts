import { DomainError } from '../../../shared/domain/domain-error';

export class HistoriaClinicaYaExisteError extends DomainError {
  constructor(pacienteId: string) {
    super(`Ya existe una historia clínica para el paciente "${pacienteId}".`);
  }
}
