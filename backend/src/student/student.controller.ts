import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StudentService } from './student.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('student')
@Controller('student')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StudentController {
  constructor(private studentService: StudentService) {}

  /**
   * Listar produtos do aluno
   * Requirements: 4.1, 4.2
   */
  @Get('products')
  @ApiOperation({ summary: 'Listar produtos do aluno' })
  async getProducts(@CurrentUser() user: any) {
    return this.studentService.getStudentProducts(user.id);
  }

  /**
   * Acessar produto específico
   * Requirements: 4.2, 4.3
   */
  @Get('products/:id')
  @ApiOperation({ summary: 'Acessar produto específico' })
  async getProduct(@CurrentUser() user: any, @Param('id') productId: string) {
    return this.studentService.getStudentProduct(user.id, parseInt(productId));
  }

  /**
   * Obter conteúdo do produto
   * Requirements: 4.2, 4.3
   */
  @Get('products/:id/content')
  @ApiOperation({ summary: 'Obter conteúdo do produto' })
  async getProductContent(@CurrentUser() user: any, @Param('id') productId: string) {
    return this.studentService.getProductContent(user.id, parseInt(productId));
  }
}
