import { prisma } from '../config/db';

export class UserRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async create(data: { email: string; passwordHash: string; role: string }) {
    return prisma.user.create({ data });
  }

  async findById(id: number) {
    return prisma.user.findUnique({ where: { id }, select: { id: true, email: true, role: true } });
  }
}
