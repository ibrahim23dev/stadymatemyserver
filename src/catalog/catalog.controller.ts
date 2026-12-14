import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CatalogService } from './catalog.service';

@ApiTags('Public Catalog — No Token Required')
@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('destinations') destinations(@Query() query: PaginationDto) { return this.catalog.destinations(query); }
  @Get('destinations/:slug') destination(@Param('slug') slug: string) { return this.catalog.destination(slug); }
  @Get('programs') programs(@Query() query: PaginationDto) { return this.catalog.programs(query); }
  @Get('programs/:id') program(@Param('id', ParseUUIDPipe) id: string) { return this.catalog.program(id); }
  @Get('universities/:slug/programs') universityPrograms(@Param('slug') slug: string, @Query() query: PaginationDto) { return this.catalog.universityPrograms(slug, query); }
  @Get('scholarships') scholarships(@Query() query: PaginationDto) { return this.catalog.scholarships(query); }
  @Get('scholarships/:id') scholarship(@Param('id', ParseUUIDPipe) id: string) { return this.catalog.scholarship(id); }
  @Get('faqs') faqs() { return this.catalog.faqs(); }
  @Get('site-content/:key') siteContent(@Param('key') key: string) { return this.catalog.siteContent(key); }
}
