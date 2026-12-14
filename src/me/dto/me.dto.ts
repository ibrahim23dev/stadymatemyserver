import { IsDateString, IsEmail, IsOptional, IsPhoneNumber, IsString, IsUUID, MaxLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional() @IsString() @MaxLength(100) firstName?: string;
  @IsOptional() @IsString() @MaxLength(100) lastName?: string;
  @IsOptional() @IsPhoneNumber() phone?: string;
  @IsOptional() @IsDateString() dateOfBirth?: string;
  @IsOptional() @IsString() @MaxLength(100) nationality?: string;
  @IsOptional() @IsString() @MaxLength(160) currentEducation?: string;
  @IsOptional() @IsString() @MaxLength(80) preferredStudyLevel?: string;
  @IsOptional() @IsString() @MaxLength(120) preferredStudyArea?: string;
}
export class CreateApplicationDto {
  @IsUUID() universityId!: string;
  @IsOptional() @IsUUID() programId?: string;
  @IsOptional() @IsString() @MaxLength(100) intake?: string;
  @IsOptional() @IsString() @MaxLength(2000) notes?: string;
}
export class UpdateApplicationDto {
  @IsOptional() @IsUUID() programId?: string;
  @IsOptional() @IsString() @MaxLength(100) intake?: string;
  @IsOptional() @IsString() @MaxLength(2000) notes?: string;
}
export class CreateConsultationDto {
  @IsString() @MaxLength(180) name!: string;
  @IsEmail() email!: string;
  @IsOptional() @IsPhoneNumber() phone?: string;
  @IsOptional() @IsDateString() preferredDate?: string;
  @IsOptional() @IsString() @MaxLength(2000) message?: string;
}
