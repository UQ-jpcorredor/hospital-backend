import { Factura, EstadoDeFactura } from '../../../domain/factura.entity';

export class FacturaResponseDto {
  id: string;
  citaId: string;
  pacienteId: string;
  medicoId: string;
  total: { monto: number; moneda: string };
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
