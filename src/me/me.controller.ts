import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthUser } from '../auth/auth-user';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UserRole } from '../generated/prisma/client';
import { CreateApplicationDto, CreateConsultationDto, UpdateApplicationDto, UpdateProfileDto } from './dto/me.dto';
import { MeService } from './me.service';

@ApiTags('Student Dashboard')
@ApiBearerAuth('bearer')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.STUDENT)
@ApiUnauthorizedResponse({ description: 'A valid access token is required.' })
@ApiForbiddenResponse({ description: 'Only STUDENT accounts may access student dashboard APIs.' })
@Controller('me')
export class MeController {
  constructor(private readonly me: MeService) {}
  @ApiOperation({ summary: 'Get the current student dashboard summary' })
  @Get('dashboard') dashboard(@CurrentUser() user: AuthUser) { return this.me.dashboard(user.id); }
  @ApiOperation({ summary: 'Get the current student profile' })
  @Get('profile') profile(@CurrentUser() user: AuthUser) { return this.me.profile(user.id); }
  @ApiOperation({ summary: 'Update the current student profile' })
  @Patch('profile') updateProfile(@CurrentUser() user: AuthUser, @Body() body: UpdateProfileDto) { return this.me.updateProfile(user.id, body); }
  @ApiOperation({ summary: 'List the current student’s saved universities' })
  @Get('saved-universities') saved(@CurrentUser() user: AuthUser, @Query() query: PaginationDto) { return this.me.saved(user.id, query); }
  @ApiOperation({ summary: 'Save a published university' })
  @Put('saved-universities/:universityId') save(@CurrentUser() user: AuthUser, @Param('universityId', ParseUUIDPipe) id: string) { return this.me.save(user.id, id); }
  @ApiOperation({ summary: 'Remove a university from saved universities' })
  @Delete('saved-universities/:universityId') @HttpCode(HttpStatus.NO_CONTENT) async unsave(@CurrentUser() user: AuthUser, @Param('universityId', ParseUUIDPipe) id: string) { await this.me.unsave(user.id, id); }
  @ApiOperation({ summary: 'Create a student admission application draft' })
  @Post('applications') createApplication(@CurrentUser() user: AuthUser, @Body() body: CreateApplicationDto) { return this.me.createApplication(user.id, body); }
  @ApiOperation({ summary: 'List the current student’s applications' })
  @Get('applications') applications(@CurrentUser() user: AuthUser, @Query() query: PaginationDto) { return this.me.applications(user.id, query); }
  @ApiOperation({ summary: 'Get one owned application' })
  @Get('applications/:id') application(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) { return this.me.application(user.id, id); }
  @ApiOperation({ summary: 'Update an owned draft application' })
  @Patch('applications/:id') updateApplication(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateApplicationDto) { return this.me.updateApplication(user.id, id, body); }
  @ApiOperation({ summary: 'Delete an owned draft application' })
  @Delete('applications/:id') @HttpCode(HttpStatus.NO_CONTENT) async deleteApplication(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) { await this.me.deleteApplication(user.id, id); }
  @ApiOperation({ summary: 'Submit an owned draft application' })
  @Post('applications/:id/submit') submit(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) { return this.me.submit(user.id, id); }
  @ApiOperation({ summary: 'Withdraw an owned non-terminal application' })
  @Post('applications/:id/withdraw') withdraw(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) { return this.me.withdraw(user.id, id); }
  @ApiOperation({ summary: 'List the current student’s notifications' })
  @Get('notifications') notifications(@CurrentUser() user: AuthUser, @Query() query: PaginationDto) { return this.me.notifications(user.id, query); }
  @ApiOperation({ summary: 'Get unread notification count' })
  @Get('notifications/unread-count') unread(@CurrentUser() user: AuthUser) { return this.me.unread(user.id); }
  @ApiOperation({ summary: 'Mark an owned notification as read' })
  @Patch('notifications/:id/read') read(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) { return this.me.read(user.id, id); }
  @ApiOperation({ summary: 'Mark all owned notifications as read' })
  @Patch('notifications/read-all') readAll(@CurrentUser() user: AuthUser) { return this.me.readAll(user.id); }
  @ApiOperation({ summary: 'Request a student consultation' })
  @Post('consultations') consultation(@CurrentUser() user: AuthUser, @Body() body: CreateConsultationDto) { return this.me.createConsultation(user.id, body); }
  @ApiOperation({ summary: 'List the current student’s consultation requests' })
  @Get('consultations') consultations(@CurrentUser() user: AuthUser, @Query() query: PaginationDto) { return this.me.consultations(user.id, query); }
}
