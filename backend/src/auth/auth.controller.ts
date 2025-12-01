import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Registrar novo usuário' })
  register(@Body() dto: RegisterDto, @Body('referralCode') referralCode?: string) {
    return this.authService.register(dto, referralCode);
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Public()
  @Post('generate-magic-link')
  @ApiOperation({ summary: 'Gerar magic link para login sem senha' })
  generateMagicLink(@Body() body: { email: string }) {
    return this.authService.generateMagicLink(body.email);
  }

  @Public()
  @Post('login-magic-link')
  @ApiOperation({ summary: 'Login usando magic link' })
  loginWithMagicLink(@Body() body: { magicToken: string }) {
    return this.authService.loginWithMagicLink(body.magicToken);
  }

  @Public()
  @Post('set-first-password')
  @ApiOperation({ summary: 'Definir primeira senha para conta sem senha' })
  setFirstPassword(@Body() body: { userId: number; password: string }) {
    return this.authService.setFirstPassword(body.userId, body.password);
  }

  @Public()
  @Post('check-has-password')
  @ApiOperation({ summary: 'Verificar se conta tem senha' })
  checkHasPassword(@Body() body: { email: string }) {
    return this.authService.checkHasPassword(body.email);
  }
}
