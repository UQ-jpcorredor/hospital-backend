import { ApiProperty } from '@nestjs/swagger';
import { Factura, EstadoDeFactura } from '../../../domain/factura.entity';

class DineroResponseDto {
  @ApiProperty({ example: 150000, description: 'Monto de la factura' })
  monto: number;

  @ApiProperty({ example: 'COP', description: 'Código ISO de la moneda' })
  moneda: string;
}

export class FacturaResponseDto {
  @ApiProperty({ example: 'f6a7b8c9-d0e1-2345-fabc-456789012345', description: 'UUID de la factura' })
  id: string;

  @ApiProperty({ example: 'c3d4e5f6-a7b8-9012-cdef-123456789012', description: 'UUID de la cita que generó esta factura' })
  citaId: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', description: 'UUID del paciente' })
  pacienteId: string;

  @ApiProperty({ example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901', description: 'UUID del médico' })
  medicoId: string;

  @ApiProperty({ type: DineroResponseDto, description: 'Total de la factura' })
  total: { monto: number; moneda: string };

  @ApiProperty({ enum: EstadoDeFactura, example: EstadoDeFactura.PENDIENTE, description: 'Estado actual de la factura' })
  estado: EstadoDeFactura;
}

export class FacturaResponseMapper {
  static desde(factura: Factura): FacturaResponseDto {
    const dto = new FacturaResponseDto();
    dto.id = factura.id;
    dto.citaId = factura.citaId;
    dto.pacienteId = factura.pacienteId;
    dto.medicoId = factura.medicoId;
    dto.total = { monto: factura.total.monto, moneda: factura.total.moneda };
    dto.estado = factura.estado;
    return dto;
  }

  static desdeLista(facturas: Factura[]): FacturaResponseDto[] {
    return facturas.map(FacturaResponseMapper.desde);
  }
}
