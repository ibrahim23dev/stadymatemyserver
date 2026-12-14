import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminUniversitiesController } from './universities/admin-universities.controller';
import { AdminUniversitiesService } from './universities/admin-universities.service';
@Module({ controllers: [AdminController, AdminUniversitiesController], providers: [AdminService, AdminUniversitiesService] })
export class AdminModule {}
