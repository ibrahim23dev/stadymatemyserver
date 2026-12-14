import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';
import { ErrorResponseDto } from '../common/swagger.dto';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { AuthUser } from './auth-user';
import { ChangePasswordDto } from './dto/change-password.dto';

class TokenDto {
  @ApiProperty({ example: 'opaque-refresh-token', maxLength: 512 })
  @IsString()
  @MaxLength(512)
  refreshToken!: string;
}

class AuthUserDto {
  @ApiProperty({ format: 'uuid', example: 'b2a1c9f8-3e70-4e35-9f42-4d188eabed81' })
  id!: string;

  @ApiProperty({ format: 'email', example: 'student@example.com' })
  email!: string;

  @ApiProperty({ enum: ['STUDENT', 'ADMIN'], example: 'STUDENT' })
  role!: string;
}

class AuthResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken!: string;

  @ApiProperty({ example: 'opaque-refresh-token' })
  refreshToken!: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType!: string;

  @ApiProperty({ example: '15m' })
  expiresIn!: string;

  @ApiProperty({ type: AuthUserDto })
  user!: AuthUserDto;
}

class SuccessResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
}

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a student account' })
  @ApiCreatedResponse({ description: 'Account created and tokens issued', type: AuthResponseDto })
  @ApiBadRequestResponse({ description: 'Request validation failed', type: ErrorResponseDto })
  @ApiConflictResponse({ description: 'Email is already registered', type: ErrorResponseDto })
  register(@Body() body: RegisterDto) {
    return this.auth.register(body);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in with email and password' })
  @ApiOkResponse({ description: 'Tokens issued', type: AuthResponseDto })
  @ApiBadRequestResponse({ description: 'Request validation failed', type: ErrorResponseDto })
  @ApiUnauthorizedResponse({ description: 'Credentials are invalid or account is inactive', type: ErrorResponseDto })
  login(@Body() body: LoginDto) {
    return this.auth.login(body);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate tokens using a refresh token' })
  @ApiOkResponse({ description: 'Refresh token rotated and new tokens issued', type: AuthResponseDto })
  @ApiBadRequestResponse({ description: 'Request validation failed', type: ErrorResponseDto })
  @ApiUnauthorizedResponse({ description: 'Refresh token is invalid, expired, or revoked', type: ErrorResponseDto })
  refresh(@Body() body: TokenDto) {
    return this.auth.refresh(body.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke a refresh token' })
  @ApiOkResponse({ description: 'Logout result', type: SuccessResponseDto })
  @ApiBadRequestResponse({ description: 'Request validation failed', type: ErrorResponseDto })
  logout(@Body() body: TokenDto) {
    return this.auth.logout(body.refreshToken);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Get the current authenticated account identity and role' })
  @ApiUnauthorizedResponse({ description: 'A valid access token is required' })
  @ApiOkResponse({ type: AuthUserDto })
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  @Post('logout-all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Revoke every refresh session for the current account' })
  @ApiUnauthorizedResponse({ description: 'A valid access token is required' })
  @HttpCode(HttpStatus.OK)
  logoutAll(@CurrentUser() user: AuthUser) {
    return this.auth.logoutAll(user.id);
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Change password and revoke all existing refresh sessions' })
  @ApiUnauthorizedResponse({ description: 'Current password or access token is invalid' })
  @HttpCode(HttpStatus.OK)
  changePassword(@CurrentUser() user: AuthUser, @Body() body: ChangePasswordDto) {
    return this.auth.changePassword(user.id, body);
  }
}
