import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { WarehousesModule } from './warehouses/warehouses.module';
import { StockModule } from './stock/stock.module';
import { MovementsModule } from './movements/movements.module';
import { KardexModule } from './kardex/kardex.module';
import { AlertsModule } from './alerts/alerts.module';
import { LotsModule } from './lots/lots.module';
import { AuditModule } from './audit/audit.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ExportModule } from './export/export.module';
import { RedisModule } from './redis/redis.module';
import { RealtimeModule } from './realtime/realtime.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USERNAME', 'inventario'),
        password: config.get('DB_PASSWORD', 'inventario_secret'),
        database: config.get('DB_DATABASE', 'inventario_db'),
        autoLoadEntities: true,
        synchronize: config.get('NODE_ENV') !== 'production',
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),
    RedisModule,
    RealtimeModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    WarehousesModule,
    StockModule,
    MovementsModule,
    KardexModule,
    AlertsModule,
    LotsModule,
    AuditModule,
    DashboardModule,
    ExportModule,
  ],
})
export class AppModule {}
