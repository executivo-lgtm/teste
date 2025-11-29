import { Module } from '@nestjs/common';
import { ProducerSalesService } from './producer-sales.service';
import { ProducerSalesController } from './producer-sales.controller';
import { PrismaModule } from '../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [ProducerSalesService],
  controllers: [ProducerSalesController],
  exports: [ProducerSalesService],
})
export class ProducerModule {}
