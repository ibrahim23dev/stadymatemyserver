import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuthUser } from '../auth/auth-user';
import { ApplicationStatus, UserRole } from '../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AdminService } from './admin.service';

class StudentStatusDto { @IsBoolean() isActive!: boolean; }
class ApplicationStatusDto { @IsEnum(ApplicationStatus) status!: ApplicationStatus; @IsOptional() @IsString() @MaxLength(2000) reason?: string; }

@ApiTags('Admin Dashboard & Operations')
@ApiBearerAuth('bearer')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiUnauthorizedResponse({ description: 'A valid access token is required.' })
@ApiForbiddenResponse({ description: 'Only ADMIN accounts may access administrative APIs.' })
export class AdminController {
  constructor(private readonly admin: AdminService) {}
  @ApiOperation({ summary: 'Get administrative dashboard overview metrics' })
  @Get('dashboard/overview') overview() { return this.admin.overview(); }
  @ApiOperation({ summary: 'List student accounts' })
  @Get('students') students(@Query() q: PaginationDto) { return this.admin.students(q); }
  @ApiOperation({ summary: 'Get a student account and profile' })
  @Get('students/:id') student(@Param('id', ParseUUIDPipe) id: string) { return this.admin.student(id); }
  @ApiOperation({ summary: 'Activate or suspend a student account' })
  @Patch('students/:id/status') studentStatus(@CurrentUser() actor: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() body: StudentStatusDto) { return this.admin.studentStatus(actor.id, id, body.isActive); }
  @ApiOperation({ summary: 'List one student’s applications' })
  @Get('students/:id/applications') studentApplications(@Param('id', ParseUUIDPipe) id: string, @Query() q: PaginationDto) { return this.admin.applications(q, id); }
  @ApiOperation({ summary: 'List all admission applications' })
  @Get('applications') applications(@Query() q: PaginationDto) { return this.admin.applications(q); }
  @ApiOperation({ summary: 'Get an application for administrative review' })
  @Get('applications/:id') application(@Param('id', ParseUUIDPipe) id: string) { return this.admin.application(id); }
  @ApiOperation({ summary: 'Apply a validated administrative application status transition' })
  @Patch('applications/:id/status') applicationStatus(@CurrentUser() actor: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() body: ApplicationStatusDto) { return this.admin.applicationStatus(actor.id, id, body); }
  @ApiOperation({ summary: 'List public contact enquiries' })
  @Get('contact-enquiries') enquiries(@Query() q: PaginationDto) { return this.admin.enquiries(q); }
  @ApiOperation({ summary: 'List consultation requests' })
  @Get('consultations') consultations(@Query() q: PaginationDto) { return this.admin.consultations(q); }
}
