import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class ListUniversitiesDto extends PaginationDto {
  @ApiPropertyOptional({ example: 'computer science', maxLength: 120, description: 'Searches university name and city' })
  @IsOptional() @IsString() @MaxLength(120) search?: string;
  @ApiPropertyOptional({ example: 'malaysia', description: 'Destination slug' })
  @IsOptional() @IsString() destination?: string;
  @ApiPropertyOptional({ enum: ['name', 'ranking', 'createdAt'], default: 'name' })
  @IsOptional() @IsIn(['name', 'ranking', 'createdAt']) sortBy = 'name';
  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'asc' })
  @IsOptional() @IsIn(['asc', 'desc']) sortOrder: 'asc' | 'desc' = 'asc';
}
