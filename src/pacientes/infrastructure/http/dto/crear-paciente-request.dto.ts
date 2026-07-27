import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TipoAfiliacion } from '../../../domain/paciente.entity';

/**
 * DTO anidado para la dirección (opcional).
 */
export class DireccionDto {
  @ApiProperty({ example: 'Calle 45 # 22-10', description: 'Calle y número' })
  @IsString()
  @IsNotEmpty()
  calle: string;

  @ApiProperty({ example: 'Bogotá', description: 'Ciudad de residencia' })
  @IsString()
  @IsNotEmpty()
  ciudad: string;
}

/**
 * Request DTO: CrearPacienteRequestDto
 *
 * Valida la forma y tipos de la petición POST /pacientes.
 * No contiene lógica de negocio (ej. no verifica duplicados) —
 * eso es responsabilidad del caso de uso y del Aggregate Root.
 */
export class CrearPacienteRequestDto {
  @ApiProperty({ example: 'María López', description: 'Nombre completo del paciente' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre no puede estar vacío.' })
  nombre: string;

  @ApiProperty({ example: '1234567890', description: 'Número de documento (6-10 dígitos)' })
  @IsString()
  @Matches(/^\d{6,10}$/, {
    message: 'El número de documento debe contener entre 6 y 10 dígitos numéricos.',
  })
  numeroDocumento: string;

  @ApiProperty({ example: '1990-05-20', description: 'Fecha de nacimiento (ISO 8601)' })
  @IsDateString({}, { message: 'La fecha de nacimiento debe ser una fecha válida (ISO 8601).' })
  fechaNacimiento: string;

  @ApiProperty({
    enum: TipoAfiliacion,
    example: TipoAfiliacion.CONTRIBUTIVO,
    description: 'Tipo de afiliación al sistema de salud',
  })
  @IsEnum(TipoAfiliacion, {
    message: `El tipo de afiliación debe ser uno de: ${Object.values(TipoAfiliacion).join(', ')}.`,
  })
  tipoAfiliacion: TipoAfiliacion;

  @ApiPropertyOptional({ example: '3001234567', description: 'Teléfono de contacto (7-10 dígitos)' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{7,10}$/, { message: 'El teléfono debe contener entre 7 y 10 dígitos.' })
  telefono?: string;

  @ApiPropertyOptional({ type: DireccionDto, description: 'Dirección de residencia (opcional)' })
  @IsOptional()
  @ValidateNested()
  @Type(() => DireccionDto)
  direccion?: DireccionDto;
}
