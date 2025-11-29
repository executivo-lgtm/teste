import { Module } from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { CheckoutController, OffersPublicController } from './checkout.controller';
import { CheckoutValidationService } from './services/checkout-validation.service';
import { PurchaseService } from './services/purchase.service';
import { PrismaModule } from '../common/prisma/prisma.module';
import { AdquirentesModule } from '../adquirentes/adquirentes.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AdquirentesModule, AuthModule],
  providers: [CheckoutService, CheckoutValidationService, PurchaseService],
  controllers: [CheckoutController, OffersPublicController],
  exports: [CheckoutService, CheckoutValidationService, PurchaseService],
})
export class CheckoutModule {}
