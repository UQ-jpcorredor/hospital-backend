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
import { TipoAfiliacion } from '../../../domain/paciente.entity';

/**
 * DTO anidado para la dirección (opcional).
 */
export class DireccionDto {
  @IsString()
  @IsNotEmpty()
  calle: string;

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
  @IsString()
  @IsNotEmpty({ message: 'El nombre no puede estar vacío.' })
  nombre: string;

  @IsString()
  @Matches(/^\d{6,10}$/, {
    message: 'El número de documento debe contener entre 6 y 10 dígitos numéricos.',
  })
  numeroDocumento: string;

  @IsDateString({}, { message: 'La fecha de nacimiento debe ser una fecha válida (ISO 8601).' })
  fechaNacimiento: string;

  @IsEnum(TipoAfiliacion, {
    message: `El tipo de afiliación debe ser uno de: ${Object.values(TipoAfiliacion).join(', ')}.`,
  })
  tipoAfiliacion: TipoAfiliacion;

  @IsOptional()
  @IsString()
  @Matches(/^\d{7,10}$/, { message: 'El teléfono debe contener entre 7 y 10 dígitos.' })
  telefono?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => DireccionDto)
  direccion?: DireccionDto;
}
