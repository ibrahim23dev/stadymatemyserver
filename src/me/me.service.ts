import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ApplicationStatus } from '../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { listResponse } from '../common/list-response';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto, CreateConsultationDto, UpdateApplicationDto, UpdateProfileDto } from './dto/me.dto';

@Injectable()
export class MeService {
  constructor(private readonly prisma: PrismaService) {}
  private page(q: PaginationDto) { return { skip: (q.page - 1) * q.pageSize, take: q.pageSize }; }
  profile(userId: string) { return this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, email: true, emailVerifiedAt: true, profile: true } }); }
  updateProfile(userId: string, body: UpdateProfileDto) { return this.prisma.studentProfile.update({ where: { userId }, data: { ...body, dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined } }); }
  async dashboard(userId: string) {
    const [applications, savedUniversities, unreadNotifications, recentApplications] = await this.prisma.$transaction([
      this.prisma.application.count({ where: { userId } }), this.prisma.savedUniversity.count({ where: { userId } }),
      this.prisma.notification.count({ where: { userId, readAt: null } }),
      this.prisma.application.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' }, take: 5, include: { university: { select: { name: true, slug: true } }, program: { select: { name: true } } } }),
    ]);
    return { counts: { applications, savedUniversities, unreadNotifications }, recentApplications };
  }
  async saved(userId: string, q: PaginationDto) { const where = { userId }; const [data,total] = await this.prisma.$transaction([this.prisma.savedUniversity.findMany({ where, include: { university: true }, orderBy: { createdAt: 'desc' }, ...this.page(q) }),this.prisma.savedUniversity.count({ where })]); return listResponse(data,total,q.page,q.pageSize); }
  async save(userId: string, universityId: string) { const university = await this.prisma.university.findFirst({ where: { id: universityId, isPublished: true, deletedAt: null } }); if (!university) throw new NotFoundException('University not found'); return this.prisma.savedUniversity.upsert({ where: { userId_universityId: { userId, universityId } }, create: { userId, universityId }, update: {} }); }
  async unsave(userId: string, universityId: string) { await this.prisma.savedUniversity.deleteMany({ where: { userId, universityId } }); }
  private async validateSelection(universityId: string, programId?: string) { const university = await this.prisma.university.findFirst({ where: { id: universityId, isPublished: true, deletedAt: null } }); if (!university) throw new NotFoundException('University not found'); if (programId && !(await this.prisma.program.findFirst({ where: { id: programId, universityId, isPublished: true, deletedAt: null } }))) throw new BadRequestException('Program does not belong to the selected university'); }
  async createApplication(userId: string, body: CreateApplicationDto) { await this.validateSelection(body.universityId, body.programId); return this.prisma.application.create({ data: { userId, ...body }, include: { university: true, program: true } }); }
  async applications(userId: string, q: PaginationDto) { const where={userId}; const [data,total]=await this.prisma.$transaction([this.prisma.application.findMany({where,include:{university:true,program:true},orderBy:{updatedAt:'desc'},...this.page(q)}),this.prisma.application.count({where})]); return listResponse(data,total,q.page,q.pageSize); }
  async application(userId: string, id: string) { const item=await this.prisma.application.findFirst({where:{id,userId},include:{university:true,program:true}}); if(!item) throw new NotFoundException('Application not found'); return item; }
  async updateApplication(userId:string,id:string,body:UpdateApplicationDto) { const item=await this.application(userId,id); if(item.status!==ApplicationStatus.DRAFT) throw new ConflictException('Only draft applications can be edited'); if(body.programId) await this.validateSelection(item.universityId,body.programId); return this.prisma.application.update({where:{id},data:body}); }
  async deleteApplication(userId:string,id:string) { const item=await this.application(userId,id); if(item.status!==ApplicationStatus.DRAFT) throw new ConflictException('Only draft applications can be deleted'); await this.prisma.application.delete({where:{id}}); }
  async submit(userId:string,id:string) { const item=await this.application(userId,id); if(item.status!==ApplicationStatus.DRAFT) throw new ConflictException('Application is not a draft'); if(!item.programId) throw new BadRequestException('A program is required before submission'); return this.prisma.application.update({where:{id},data:{status:ApplicationStatus.SUBMITTED,submittedAt:new Date()}}); }
  async withdraw(userId:string,id:string) { const item=await this.application(userId,id); const terminal = new Set<ApplicationStatus>([ApplicationStatus.ACCEPTED,ApplicationStatus.REJECTED,ApplicationStatus.WITHDRAWN]); if(terminal.has(item.status)) throw new ConflictException('Application cannot be withdrawn'); return this.prisma.application.update({where:{id},data:{status:ApplicationStatus.WITHDRAWN}}); }
  async notifications(userId:string,q:PaginationDto){const where={userId};const[data,total]=await this.prisma.$transaction([this.prisma.notification.findMany({where,orderBy:{createdAt:'desc'},...this.page(q)}),this.prisma.notification.count({where})]);return listResponse(data,total,q.page,q.pageSize);}
  async unread(userId:string){return{count:await this.prisma.notification.count({where:{userId,readAt:null}})};}
  async read(userId:string,id:string){const result=await this.prisma.notification.updateMany({where:{id,userId},data:{readAt:new Date()}});if(!result.count)throw new NotFoundException('Notification not found');return{success:true};}
  async readAll(userId:string){await this.prisma.notification.updateMany({where:{userId,readAt:null},data:{readAt:new Date()}});return{success:true};}
  createConsultation(userId:string,body:CreateConsultationDto){return this.prisma.consultation.create({data:{...body,userId,preferredDate:body.preferredDate?new Date(body.preferredDate):undefined}});}
  async consultations(userId:string,q:PaginationDto){const where={userId};const[data,total]=await this.prisma.$transaction([this.prisma.consultation.findMany({where,orderBy:{createdAt:'desc'},...this.page(q)}),this.prisma.consultation.count({where})]);return listResponse(data,total,q.page,q.pageSize);}
}
