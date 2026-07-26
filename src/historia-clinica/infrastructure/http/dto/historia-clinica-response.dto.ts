import { HistoriaClinica } from '../../../domain/historia-clinica.entity';

export class EntradaClinicaResponseDto {
  id: string;
  fecha: string;
  medicoId: string;
  diagnostico: string;
  notas: string;
  receta: string | null;
}

export class HistoriaClinicaResponseDto {
  id: string;
  pacienteId: string;
  version: number;
  entradas: EntradaClinicaResponseDto[];
}

export class HistoriaClinicaResponseMapper {
  static desde(historia: HistoriaClinica): HistoriaClinicaResponseDto {
    const dto = new HistoriaClinicaResponseDto();
    dto.id = historia.id;
    dto.pacienteId = historia.pacienteId;
    dto.version = historia.version;
    dto.entradas = historia.entradas.map((e) => ({
      id: e.id,
      fecha: (e.fecha instanceof Date
        ? e.fecha
        : new Date(e.fecha)
      ).toISOString(),
      medicoId: e.medicoId,
      diagnostico: e.diagnostico,
      notas: e.notas,
      receta: e.receta,
    }));
    return dto;
  }
}
