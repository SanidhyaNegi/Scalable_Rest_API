import { prisma } from '../config/db';

export class TaskRepository {
  async findAllByUser(userId: number) {
    return prisma.task.findMany({ where: { userId } });
  }

  async findAllForAdmin() {
    return prisma.task.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findById(id: number, userId: number) {
    return prisma.task.findFirst({ where: { id, userId } });
  }

  async findByIdForAdmin(id: number) {
    return prisma.task.findUnique({ where: { id } });
  }

  async create(data: { title: string; description?: string; status: string; userId: number }) {
    return prisma.task.create({ data });
  }

  async update(id: number, userId: number, data: { title?: string; description?: string; status?: string }) {
    const existingTask = await this.findById(id, userId);
    if (!existingTask) {
      return null;
    }

    return prisma.task.update({ where: { id }, data });
  }
  
  async updateByAdmin(id: number, data: { title?: string; description?: string; status?: string }) {
    const existingTask = await this.findByIdForAdmin(id);
    if (!existingTask) {
      return null;
    }

    return prisma.task.update({ where: { id }, data });
  }

  async delete(id: number, userId: number) {
    const existingTask = await this.findById(id, userId);
    if (!existingTask) {
      return null;
    }

    return prisma.task.delete({ where: { id } });
  }

  async deleteByAdmin(id: number) {
    const existingTask = await this.findByIdForAdmin(id);
    if (!existingTask) {
      return null;
    }

    return prisma.task.delete({ where: { id } });
  }
}
