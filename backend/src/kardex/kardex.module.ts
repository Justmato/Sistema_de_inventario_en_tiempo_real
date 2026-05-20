import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KardexEntry } from './entities/kardex-entry.entity';
import { KardexService } from './kardex.service';
import { KardexController } from './kardex.controller';

@Module({
  imports: [TypeOrmModule.forFeature([KardexEntry])],
  providers: [KardexService],
  controllers: [KardexController],
  exports: [KardexService],
})
export class KardexModule {}
