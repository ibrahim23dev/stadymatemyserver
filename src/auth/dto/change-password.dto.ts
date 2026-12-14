import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;

export class ChangePasswordDto {
  @IsString() @MaxLength(128) currentPassword!: string;
  @IsString() @MinLength(12) @MaxLength(128)
  @Matches(strongPassword, { message: 'New password must include upper and lower case letters, a number, and a symbol' })
  newPassword!: string;
}
