import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class RegisterDto {
  @ApiProperty({ example: 'student@example.com', maxLength: 320, format: 'email' })
  @IsEmail() @MaxLength(320) email!: string;
  @ApiProperty({ example: 'StrongPass123!', minLength: 12, maxLength: 128, format: 'password', description: 'Must include upper and lower case letters, a number, and a symbol' })
  @IsString() @MinLength(12) @MaxLength(128) @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, { message: 'Password must include upper and lower case letters, a number, and a symbol' }) password!: string;
  @ApiProperty({ example: 'Amina', minLength: 1, maxLength: 100 })
  @IsString() @MinLength(1) @MaxLength(100) firstName!: string;
  @ApiProperty({ example: 'Rahman', minLength: 1, maxLength: 100 })
  @IsString() @MinLength(1) @MaxLength(100) lastName!: string;
}
