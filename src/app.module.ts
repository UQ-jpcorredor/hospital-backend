import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EventBusModule } from './shared/infrastructure/event-bus.module';
import { PacientesModule } from './pacientes/pacientes.module';
import { PacienteOrmEntity } from './pacientes/infrastructure/persistence/paciente-orm.entity';
import { MedicosModule } from './medicos/medicos.module';
import { MedicoOrmEntity } from './medicos/infrastructure/persistence/medico-orm.entity';
import { AgendaModule } from './agenda/agenda.module';
import { CitaOrmEntity } from './agenda/infrastructure/persistence/cita-orm.entity';
import { HistoriaClinicaModule } from './historia-clinica/historia-clinica.module';
import { EventoHistoriaClinicaOrmEntity } from './historia-clinica/infrastructure/persistence/evento-historia-clinica-orm.entity';
import { FacturacionModule } from './facturacion/facturacion.module';
import { FacturaOrmEntity } from './facturacion/infrastructure/persistence/factura-orm.entity';
import { FarmaciaModule } from './farmacia/farmacia.module';
import { DispensacionOrmEntity } from './farmacia/infrastructure/persistence/dispensacion-orm.entity';

@Module({
  imports: [
    // Carga variables de entorno desde .env
    ConfigModule.forRoot({ isGlobal: true }),

    // Conexión a PostgreSQL usando variables de entorno
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USER', 'postgres'),
        password: config.get<string>('DB_PASSWORD', 'postgres'),
        database: config.get<string>('DB_NAME', 'hospital'),
        entities: [PacienteOrmEntity, MedicoOrmEntity, CitaOrmEntity, EventoHistoriaClinicaOrmEntity, FacturaOrmEntity, DispensacionOrmEntity],
        synchronize: config.get<string>('NODE_ENV') !== 'production',
      }),
      inject: [ConfigService],
    }),

    // Kernel compartido: bus de eventos in-process
    EventBusModule,

    // Bounded contexts
    PacientesModule,
    MedicosModule,
    AgendaModule,
    HistoriaClinicaModule,
    FacturacionModule,
    FarmaciaModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

