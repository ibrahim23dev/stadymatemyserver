import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { listResponse } from '../common/list-response';
import { PrismaService } from '../prisma/prisma.service';
import { ListUniversitiesDto } from './dto/list-universities.dto';

@Injectable()
export class UniversitiesService {
  constructor(private readonly prisma: PrismaService) {}
  async list(query: ListUniversitiesDto) {
    const where: Prisma.UniversityWhereInput = {
      isPublished: true, deletedAt: null,
      OR: [{ destinationId: null }, { destination: { isPublished: true, deletedAt: null } }],
      ...(query.search ? { AND: [{ OR: [{ name: { contains: query.search, mode: 'insensitive' } }, { city: { contains: query.search, mode: 'insensitive' } }] }] } : {}),
      ...(query.destination ? { destination: { slug: query.destination } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.university.findMany({ where, include: { destination: true }, orderBy: { [query.sortBy]: query.sortOrder }, skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
      this.prisma.university.count({ where }),
    ]);
    return listResponse(data, total, query.page, query.pageSize);
  }
  async bySlug(slug: string) {
    const university = await this.prisma.university.findFirst({ where: { slug, isPublished: true, deletedAt: null, OR: [{ destinationId: null }, { destination: { isPublished: true, deletedAt: null } }] }, include: { destination: true, programs: { where: { isPublished: true, deletedAt: null } }, scholarships: { where: { isPublished: true, deletedAt: null } } } });
    if (!university) throw new NotFoundException('University not found');
    return university;
  }
}
