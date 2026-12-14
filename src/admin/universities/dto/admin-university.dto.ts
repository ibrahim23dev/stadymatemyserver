import { PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class CreateAdminUniversityDto {
  @IsOptional() @IsUUID() destinationId?: string;
  @IsString() @MinLength(2) @MaxLength(180)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'slug must use lowercase letters, numbers, and hyphens' })
  slug!: string;
  @IsString() @MinLength(2) @MaxLength(200) name!: string;
  @IsOptional() @IsString() @MaxLength(1000) shortDescription?: string;
  @IsOptional() @IsString() @MaxLength(30000) description?: string;
  @IsOptional() @IsString() @MaxLength(120) city?: string;
  @IsOptional() @IsUrl({ require_tld: false }) @MaxLength(2048) websiteUrl?: string;
  @IsOptional() @IsUrl({ require_tld: false }) @MaxLength(2048) logoUrl?: string;
  @IsOptional() @IsUrl({ require_tld: false }) @MaxLength(2048) coverImageUrl?: string;
  @IsOptional() @IsInt() @Min(1) @Max(100000) ranking?: number;
  @IsOptional() @IsObject() metadata?: Record<string, unknown>;
  @IsOptional() @IsBoolean() isPublished?: boolean;
}

export class UpdateAdminUniversityDto extends PartialType(CreateAdminUniversityDto) {}

export class ListAdminUniversitiesDto extends PaginationDto {
  @IsOptional() @IsString() @MaxLength(120) search?: string;
  @IsOptional() @IsUUID() destinationId?: string;
  @IsOptional() @IsIn(['all', 'published', 'draft', 'archived']) status: 'all' | 'published' | 'draft' | 'archived' = 'all';
  @IsOptional() @IsIn(['name', 'createdAt', 'updatedAt', 'ranking']) sortBy: 'name' | 'createdAt' | 'updatedAt' | 'ranking' = 'updatedAt';
  @IsOptional() @IsIn(['asc', 'desc']) sortOrder: 'asc' | 'desc' = 'desc';
}
