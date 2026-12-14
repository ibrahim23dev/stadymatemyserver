import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationDto } from '../common/dto/pagination.dto';
import { listResponse } from '../common/list-response';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}
  private page(query: PaginationDto) { return { skip: (query.page - 1) * query.pageSize, take: query.pageSize }; }

  async destinations(query: PaginationDto) {
    const where = { isPublished: true, deletedAt: null };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.destination.findMany({ where, orderBy: { name: 'asc' }, ...this.page(query) }),
      this.prisma.destination.count({ where }),
    ]);
    return listResponse(data, total, query.page, query.pageSize);
  }
  async destination(slug: string) {
    const data = await this.prisma.destination.findFirst({ where: { slug, isPublished: true, deletedAt: null }, include: { universities: { where: { isPublished: true, deletedAt: null } } } });
    if (!data) throw new NotFoundException('Destination not found');
    return data;
  }
  async programs(query: PaginationDto, universityId?: string) {
    const where = { isPublished: true, deletedAt: null, ...(universityId ? { universityId } : {}), university: { isPublished: true, deletedAt: null } };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.program.findMany({ where, include: { university: { select: { id: true, slug: true, name: true } } }, orderBy: { name: 'asc' }, ...this.page(query) }),
      this.prisma.program.count({ where }),
    ]);
    return listResponse(data, total, query.page, query.pageSize);
  }
  async program(id: string) {
    const data = await this.prisma.program.findFirst({ where: { id, isPublished: true, deletedAt: null, university: { isPublished: true, deletedAt: null } }, include: { university: true } });
    if (!data) throw new NotFoundException('Program not found');
    return data;
  }
  async universityPrograms(slug: string, query: PaginationDto) {
    const university = await this.prisma.university.findFirst({ where: { slug, isPublished: true, deletedAt: null }, select: { id: true } });
    if (!university) throw new NotFoundException('University not found');
    return this.programs(query, university.id);
  }
  async scholarships(query: PaginationDto) {
    const where = { isPublished: true, deletedAt: null };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.scholarship.findMany({ where, include: { university: { select: { id: true, slug: true, name: true } } }, orderBy: { deadline: 'asc' }, ...this.page(query) }),
      this.prisma.scholarship.count({ where }),
    ]);
    return listResponse(data, total, query.page, query.pageSize);
  }
  async scholarship(id: string) {
    const data = await this.prisma.scholarship.findFirst({ where: { id, isPublished: true, deletedAt: null }, include: { university: true } });
    if (!data) throw new NotFoundException('Scholarship not found');
    return data;
  }
  faqs() { return this.prisma.faq.findMany({ where: { isPublished: true }, orderBy: { sortOrder: 'asc' } }); }
  async siteContent(key: string) {
    const data = await this.prisma.siteContent.findFirst({ where: { key, isPublished: true } });
    if (!data) throw new NotFoundException('Content not found');
    return data;
  }
}
