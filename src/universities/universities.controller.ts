import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ListUniversitiesDto } from './dto/list-universities.dto';
import { UniversitiesService } from './universities.service';

@ApiTags('Universities')
@Controller('universities')
export class UniversitiesController {
  constructor(private readonly service: UniversitiesService) {}
  @Get() list(@Query() query: ListUniversitiesDto) { return this.service.list(query); }
  @Get(':slug') bySlug(@Param('slug') slug: string) { return this.service.bySlug(slug); }
}
