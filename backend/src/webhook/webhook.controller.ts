import { Controller, Post, Body, Headers, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { WebhookService } from './webhook.service';

@ApiTags('webhook')
@Controller('webhook')
export class WebhookController {
  constructor(private webhookService: WebhookService) {}

  /**
   * Processar webhook do Asaas
   * Requirements: 5.1, 5.2
   */
  @Post('asaas')
  @HttpCode(200)
  @ApiOperation({ summary: 'Processar webhook Asaas' })
  async processAsaasWebhook(
    @Body() payload: any,
    @Headers('asaas-signature') signature?: string,
  ) {
    return this.webhookService.processAsaasWebhook(payload, signature);
  }

  /**
   * Processar webhook do Pagarme
   * Requirements: 5.1, 5.2
   */
  @Post('pagarme')
  @HttpCode(200)
  @ApiOperation({ summary: 'Processar webhook Pagarme' })
  async processPagarmeWebhook(
    @Body() payload: any,
    @Headers('x-hub-signature') signature?: string,
  ) {
    return this.webhookService.processPagarmeWebhook(payload, signature);
  }
}
