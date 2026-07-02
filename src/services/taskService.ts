import { TaskRepository } from '../repositories/taskRepository';

export class TaskService {
  constructor(private readonly taskRepository = new TaskRepository()) {}

  async getTasks(userId: number, role: string, includeAll: boolean) {
    if (role === 'ADMIN' && includeAll) {
      return this.taskRepository.findAllForAdmin();
    }

    return this.taskRepository.findAllByUser(userId);
  }

  async getTaskById(id: number, userId: number, role: string) {
    if (role === 'ADMIN') {
      return this.taskRepository.findByIdForAdmin(id);
    }

    return this.taskRepository.findById(id, userId);
  }

  async createTask(data: { title: string; description?: string; status: string; userId: number }) {
    return this.taskRepository.create(data);
  }

  async updateTask(id: number, userId: number, role: string, data: { title?: string; description?: string; status?: string }) {
    if (role === 'ADMIN') {
      return this.taskRepository.updateByAdmin(id, data);
    }

    return this.taskRepository.update(id, userId, data);
  }

  async deleteTask(id: number, userId: number, role: string) {
    if (role === 'ADMIN') {
      return this.taskRepository.deleteByAdmin(id);
    }

    return this.taskRepository.delete(id, userId);
  }
}
