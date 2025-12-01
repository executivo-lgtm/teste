import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { BuyersService } from './buyers.service';

@ApiTags('buyers')
@Controller('buyers')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BuyersController {
  constructor(private buyersService: BuyersService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos os compradores do produtor' })
  async list(@CurrentUser() user: any) {
    return this.buyersService.listBuyers(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter detalhes de um comprador' })
  async getDetails(@CurrentUser() user: any, @Param('id') id: string) {
    return this.buyersService.getBuyerDetails(user.id, parseInt(id));
  }

  @Post(':id/magic-link')
  @ApiOperation({ summary: 'Gerar magic link para o comprador' })
  async generateMagicLink(@CurrentUser() user: any, @Param('id') id: string) {
    return this.buyersService.generateMagicLink(user.id, parseInt(id));
  }

  @Post(':id/set-password')
  @ApiOperation({ summary: 'Definir senha para o comprador' })
  async setPassword(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { password: string },
  ) {
    return this.buyersService.setPassword(user.id, parseInt(id), body.password);
  }

  @Put(':id/toggle-status')
  @ApiOperation({ summary: 'Ativar/desativar acesso do comprador' })
  async toggleStatus(@CurrentUser() user: any, @Param('id') id: string) {
    return this.buyersService.toggleStatus(user.id, parseInt(id));
  }

  @Delete(':buyerId/products/:productId/access')
  @ApiOperation({ summary: 'Revogar acesso a um produto' })
  async revokeAccess(
    @CurrentUser() user: any,
    @Param('buyerId') buyerId: string,
    @Param('productId') productId: string,
  ) {
    return this.buyersService.revokeAccess(user.id, parseInt(buyerId), parseInt(productId));
  }

  @Post(':buyerId/products/:productId/access')
  @ApiOperation({ summary: 'Conceder acesso a um produto' })
  async grantAccess(
    @CurrentUser() user: any,
    @Param('buyerId') buyerId: string,
    @Param('productId') productId: string,
  ) {
    return this.buyersService.grantAccess(user.id, parseInt(buyerId), parseInt(productId));
  }
}
