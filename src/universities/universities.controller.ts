import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { Destination, University } from '../generated/prisma/client';
import { ErrorResponseDto } from '../common/swagger.dto';
import { ListUniversitiesDto } from './dto/list-universities.dto';
import { UniversitiesService } from './universities.service';

class DestinationResponseDto implements Partial<Destination> {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'malaysia' }) slug!: string;
  @ApiProperty({ example: 'Malaysia' }) name!: string;
  @ApiPropertyOptional({ nullable: true }) summary!: string | null;
  @ApiPropertyOptional({ nullable: true }) description!: string | null;
}

class ProgramResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'computer-science' }) slug!: string;
  @ApiProperty({ example: 'BSc Computer Science' }) name!: string;
  @ApiProperty({ example: 'Bachelor' }) level!: string;
  @ApiPropertyOptional({ nullable: true }) studyArea!: string | null;
  @ApiPropertyOptional({ nullable: true }) description!: string | null;
  @ApiPropertyOptional({ nullable: true }) durationMonths!: number | null;
  @ApiPropertyOptional({ nullable: true, example: '12000.00' }) tuitionAmount!: string | null;
  @ApiPropertyOptional({ nullable: true, example: 'MYR' }) tuitionCurrency!: string | null;
}

class ScholarshipResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'merit-scholarship' }) slug!: string;
  @ApiProperty({ example: 'International Merit Award' }) title!: string;
  @ApiPropertyOptional({ nullable: true }) description!: string | null;
  @ApiPropertyOptional({ nullable: true, example: '5000.00' }) awardAmount!: string | null;
  @ApiPropertyOptional({ nullable: true, example: 'MYR' }) awardCurrency!: string | null;
  @ApiPropertyOptional({ nullable: true, format: 'date-time' }) deadline!: Date | null;
}

class UniversityResponseDto implements Partial<University> {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'university-of-malaya' }) slug!: string;
  @ApiProperty({ example: 'University of Malaya' }) name!: string;
  @ApiPropertyOptional({ nullable: true }) shortDescription!: string | null;
  @ApiPropertyOptional({ nullable: true }) description!: string | null;
  @ApiPropertyOptional({ nullable: true }) city!: string | null;
  @ApiPropertyOptional({ nullable: true, format: 'uri' }) websiteUrl!: string | null;
  @ApiPropertyOptional({ nullable: true, format: 'uri' }) logoUrl!: string | null;
  @ApiPropertyOptional({ nullable: true }) ranking!: number | null;
  @ApiPropertyOptional({ nullable: true, type: DestinationResponseDto }) destination!: DestinationResponseDto | null;
  @ApiProperty({ format: 'date-time' }) createdAt!: Date;
  @ApiProperty({ format: 'date-time' }) updatedAt!: Date;
}

class UniversityDetailResponseDto extends UniversityResponseDto {
  @ApiProperty({ type: [ProgramResponseDto] }) programs!: ProgramResponseDto[];
  @ApiProperty({ type: [ScholarshipResponseDto] }) scholarships!: ScholarshipResponseDto[];
}

class UniversityListMetaDto {
  @ApiProperty({ example: 42 }) total!: number;
  @ApiProperty({ example: 1 }) page!: number;
  @ApiProperty({ example: 20 }) pageSize!: number;
  @ApiProperty({ example: 3 }) pageCount!: number;
}

class UniversityListResponseDto {
  @ApiProperty({ type: [UniversityResponseDto] }) data!: UniversityResponseDto[];
  @ApiProperty({ type: UniversityListMetaDto }) meta!: UniversityListMetaDto;
}

@ApiTags('Public Universities — No Token Required')
@Controller('universities')
export class UniversitiesController {
  constructor(private readonly service: UniversitiesService) {}

  @Get()
  @ApiOperation({ summary: 'List published universities' })
  @ApiOkResponse({ description: 'Paginated university list', type: UniversityListResponseDto })
  @ApiBadRequestResponse({ description: 'Query validation failed', type: ErrorResponseDto })
  list(@Query() query: ListUniversitiesDto) {
    return this.service.list(query);
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get a published university by slug' })
  @ApiOkResponse({ description: 'University with its published programs and scholarships', type: UniversityDetailResponseDto })
  @ApiNotFoundResponse({ description: 'University not found', type: ErrorResponseDto })
  @ApiBadRequestResponse({ description: 'Slug is required', type: ErrorResponseDto })
  bySlug(@Param('slug') slug: string) {
    return this.service.bySlug(slug);
  }
}
