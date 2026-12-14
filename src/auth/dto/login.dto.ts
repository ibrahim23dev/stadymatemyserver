import { IsEmail, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class LoginDto {
  @ApiProperty({ example: 'student@example.com', format: 'email' })
  @IsEmail() email!: string;
  @ApiProperty({ example: 'StrongPass123!', maxLength: 128, format: 'password' })
  @IsString() @MaxLength(128) password!: string;
}
