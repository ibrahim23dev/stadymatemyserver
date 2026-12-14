import { PrismaService } from '../../prisma/prisma.service';
import { AdminUniversitiesService } from './admin-universities.service';

describe('AdminUniversitiesService', () => {
  it('creates dashboard-authored universities as non-sample drafts by default', async () => {
    const create = jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'university-id', ...data }));
    const prisma = { university: { create } } as unknown as PrismaService;
    const service = new AdminUniversitiesService(prisma);

    await service.create({ slug: 'new-university', name: 'New University' });

    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        slug: 'new-university',
        name: 'New University',
        isPublished: false,
        isSample: false,
      }),
    }));
  });
});
