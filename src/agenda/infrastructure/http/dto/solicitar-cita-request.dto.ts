import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Request DTO: SolicitarCitaRequestDto
 * Valida la forma de POST /citas.
 */
export class SolicitarCitaRequestDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', description: 'UUID del paciente' })
  @IsUUID('4', { message: 'pacienteId debe ser un UUID válido.' })
  pacienteId: string;

  @ApiProperty({ example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901', description: 'UUID del médico' })
  @IsUUID('4', { message: 'medicoId debe ser un UUID válido.' })
  medicoId: string;

  @ApiProperty({ example: '2025-08-10T09:00:00.000Z', description: 'Inicio del rango horario (ISO 8601)' })
  @IsDateString({}, { message: 'inicioRango debe ser una fecha ISO 8601 válida.' })
  inicioRango: string;

  @ApiProperty({ example: '2025-08-10T09:30:00.000Z', description: 'Fin del rango horario (ISO 8601)' })
  @IsDateString({}, { message: 'finRango debe ser una fecha ISO 8601 válida.' })
  finRango: string;

  @ApiPropertyOptional({ example: 'Dolor de cabeza recurrente', description: 'Motivo de la consulta' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  motivoConsulta?: string;
}
