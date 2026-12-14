import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse, ApiForbiddenResponse, ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Roles } from '../../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { UserRole } from '../../generated/prisma/client';
import { AdminUniversitiesService } from './admin-universities.service';
import { CreateAdminUniversityDto, ListAdminUniversitiesDto, UpdateAdminUniversityDto } from './dto/admin-university.dto';

@ApiTags('Admin Universities & Catalog')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiUnauthorizedResponse({ description: 'A valid access token is required.' })
@ApiForbiddenResponse({ description: 'Only ADMIN accounts may manage universities.' })
@Controller('admin/universities')
export class AdminUniversitiesController {
  constructor(private readonly universities: AdminUniversitiesService) {}

  @Get()
  @ApiOperation({ summary: 'List all universities, including drafts and archived records' })
  @ApiOkResponse({ description: 'Paginated administrative university list' })
  list(@Query() query: ListAdminUniversitiesDto) { return this.universities.list(query); }

  @Get(':id')
  @ApiOperation({ summary: 'Get complete administrative university details' })
  @ApiOkResponse({ description: 'University with destination, programs, scholarships and usage counts' })
  @ApiNotFoundResponse({ description: 'University not found' })
  byId(@Param('id', ParseUUIDPipe) id: string) { return this.universities.byId(id); }

  @Post()
  @ApiOperation({ summary: 'Create a university from the admin dashboard' })
  @ApiCreatedResponse({ description: 'University created; defaults to draft unless explicitly published' })
  @ApiConflictResponse({ description: 'University slug already exists' })
  create(@Body() body: CreateAdminUniversityDto) { return this.universities.create(body); }

  @Patch(':id')
  @ApiOperation({ summary: 'Update university details from the admin dashboard' })
  @ApiOkResponse({ description: 'University updated' })
  @ApiNotFoundResponse({ description: 'University not found' })
  @ApiConflictResponse({ description: 'University slug already exists' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateAdminUniversityDto) { return this.universities.update(id, body); }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Publish a university to the public catalog' })
  publish(@Param('id', ParseUUIDPipe) id: string) { return this.universities.publish(id); }

  @Post(':id/unpublish')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove a university from the public catalog without archiving it' })
  unpublish(@Param('id', ParseUUIDPipe) id: string) { return this.universities.unpublish(id); }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Archive a university safely instead of destroying history' })
  @ApiNoContentResponse({ description: 'University archived and dependent catalog records unpublished' })
  async archive(@Param('id', ParseUUIDPipe) id: string) { await this.universities.archive(id); }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restore an archived university as an unpublished draft' })
  restore(@Param('id', ParseUUIDPipe) id: string) { return this.universities.restore(id); }
}
