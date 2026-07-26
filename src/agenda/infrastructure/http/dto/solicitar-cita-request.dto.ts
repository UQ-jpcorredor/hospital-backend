import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

/**
 * Request DTO: SolicitarCitaRequestDto
 * Valida la forma de POST /citas.
 */
export class SolicitarCitaRequestDto {
  @IsUUID('4', { message: 'pacienteId debe ser un UUID válido.' })
  pacienteId: string;

  @IsUUID('4', { message: 'medicoId debe ser un UUID válido.' })
  medicoId: string;

  @IsDateString({}, { message: 'inicioRango debe ser una fecha ISO 8601 válida.' })
  inicioRango: string;

  @IsDateString({}, { message: 'finRango debe ser una fecha ISO 8601 válida.' })
  finRango: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  motivoConsulta?: string;
}
