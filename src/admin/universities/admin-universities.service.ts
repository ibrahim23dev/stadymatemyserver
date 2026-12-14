import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { listResponse } from '../../common/list-response';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAdminUniversityDto, ListAdminUniversitiesDto, UpdateAdminUniversityDto } from './dto/admin-university.dto';

@Injectable()
export class AdminUniversitiesService {
  constructor(private readonly prisma: PrismaService) {}

  private async destination(destinationId: string, requirePublished = false) {
    const destination = await this.prisma.destination.findFirst({
      where: { id: destinationId, deletedAt: null, ...(requirePublished ? { isPublished: true } : {}) },
      select: { id: true, name: true, isPublished: true },
    });
    if (!destination) throw new BadRequestException(requirePublished ? 'A published destination is required before publishing this university' : 'Destination not found or archived');
    return destination;
  }

  private mapConflict(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new ConflictException('A university with this slug already exists');
    }
    throw error;
  }

  async list(query: ListAdminUniversitiesDto) {
    const where: Prisma.UniversityWhereInput = {
      ...(query.search ? { OR: [{ name: { contains: query.search, mode: 'insensitive' } }, { slug: { contains: query.search, mode: 'insensitive' } }, { city: { contains: query.search, mode: 'insensitive' } }] } : {}),
      ...(query.destinationId ? { destinationId: query.destinationId } : {}),
      ...(query.status === 'published' ? { isPublished: true, deletedAt: null } : {}),
      ...(query.status === 'draft' ? { isPublished: false, deletedAt: null } : {}),
      ...(query.status === 'archived' ? { deletedAt: { not: null } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.university.findMany({
        where,
        include: { destination: { select: { id: true, slug: true, name: true, isPublished: true, deletedAt: true } }, _count: { select: { programs: true, scholarships: true, applications: true, savedBy: true } } },
        orderBy: { [query.sortBy]: query.sortOrder },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.university.count({ where }),
    ]);
    return listResponse(data, total, query.page, query.pageSize);
  }

  async byId(id: string) {
    const university = await this.prisma.university.findUnique({
      where: { id },
      include: { destination: true, programs: { orderBy: { name: 'asc' } }, scholarships: { orderBy: { title: 'asc' } }, _count: { select: { applications: true, savedBy: true } } },
    });
    if (!university) throw new NotFoundException('University not found');
    return university;
  }

  async create(input: CreateAdminUniversityDto) {
    if (input.destinationId) await this.destination(input.destinationId, input.isPublished);
    try {
      return await this.prisma.university.create({
        data: {
          slug: input.slug.trim().toLowerCase(),
          name: input.name.trim(),
          shortDescription: input.shortDescription,
          description: input.description,
          city: input.city,
          websiteUrl: input.websiteUrl,
          logoUrl: input.logoUrl,
          coverImageUrl: input.coverImageUrl,
          ranking: input.ranking,
          metadata: input.metadata as Prisma.InputJsonValue | undefined,
          isPublished: input.isPublished ?? false,
          isSample: false,
          destination: input.destinationId ? { connect: { id: input.destinationId } } : undefined,
        },
        include: { destination: true },
      });
    } catch (error) {
      this.mapConflict(error);
    }
  }

  async update(id: string, input: UpdateAdminUniversityDto) {
    const current = await this.byId(id);
    if (current.deletedAt && input.isPublished) throw new ConflictException('Restore the university before publishing it');
    const destinationId = input.destinationId ?? current.destinationId;
    if (destinationId) await this.destination(destinationId, input.isPublished ?? current.isPublished);
    try {
      return await this.prisma.university.update({
        where: { id },
        data: {
          slug: input.slug?.trim().toLowerCase(),
          name: input.name?.trim(),
          shortDescription: input.shortDescription,
          description: input.description,
          city: input.city,
          websiteUrl: input.websiteUrl,
          logoUrl: input.logoUrl,
          coverImageUrl: input.coverImageUrl,
          ranking: input.ranking,
          metadata: input.metadata as Prisma.InputJsonValue | undefined,
          isPublished: input.isPublished,
          destination: input.destinationId ? { connect: { id: input.destinationId } } : undefined,
        },
        include: { destination: true },
      });
    } catch (error) {
      this.mapConflict(error);
    }
  }

  async publish(id: string) {
    const current = await this.byId(id);
    if (current.deletedAt) throw new ConflictException('Restore the university before publishing it');
    if (current.destinationId) await this.destination(current.destinationId, true);
    return this.prisma.university.update({ where: { id }, data: { isPublished: true }, include: { destination: true } });
  }

  async unpublish(id: string) {
    await this.byId(id);
    return this.prisma.university.update({ where: { id }, data: { isPublished: false }, include: { destination: true } });
  }

  async archive(id: string) {
    await this.byId(id);
    await this.prisma.$transaction([
      this.prisma.university.update({ where: { id }, data: { isPublished: false, deletedAt: new Date() } }),
      this.prisma.program.updateMany({ where: { universityId: id, deletedAt: null }, data: { isPublished: false } }),
      this.prisma.scholarship.updateMany({ where: { universityId: id, deletedAt: null }, data: { isPublished: false } }),
    ]);
  }

  async restore(id: string) {
    const current = await this.byId(id);
    if (!current.deletedAt) throw new ConflictException('University is not archived');
    return this.prisma.university.update({ where: { id }, data: { deletedAt: null, isPublished: false }, include: { destination: true } });
  }
}
