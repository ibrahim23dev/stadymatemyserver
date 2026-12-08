import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { IsString, MaxLength } from 'class-validator';
class TokenDto { @IsString() @MaxLength(512) refreshToken: string; }
@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('register') register(@Body() body: RegisterDto) { return this.auth.register(body); }
  @Post('login') login(@Body() body: LoginDto) { return this.auth.login(body); }
  @Post('refresh') refresh(@Body() body: TokenDto) { return this.auth.refresh(body.refreshToken); }
  @Post('logout') logout(@Body() body: TokenDto) { return this.auth.logout(body.refreshToken); }
}
