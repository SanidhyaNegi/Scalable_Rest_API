import { Request, Response } from 'express';
import { TaskService } from '../services/taskService';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/AppError';

export class TaskController {
  constructor(private readonly taskService = new TaskService()) {}

  getTasks = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user;
    if (!user) {
      throw new AppError(401, 'Unauthorized');
    }

    const includeAll = req.query.all === 'true';
    const tasks = await this.taskService.getTasks(user.id, user.role, includeAll);
    res.status(200).json({ success: true, data: tasks });
  });

  getTaskById = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user;
    if (!user) {
      throw new AppError(401, 'Unauthorized');
    }

    const task = await this.taskService.getTaskById(Number(req.params.id), user.id, user.role);
    if (!task) {
      throw new AppError(404, 'Task not found');
    }

    res.status(200).json({ success: true, data: task });
  });

  createTask = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user;
    if (!user) {
      throw new AppError(401, 'Unauthorized');
    }

    const task = await this.taskService.createTask({
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      userId: user.id
    });

    res.status(201).json({ success: true, data: task });
  });

  updateTask = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user;
    if (!user) {
      throw new AppError(401, 'Unauthorized');
    }

    const task = await this.taskService.updateTask(Number(req.params.id), user.id, user.role, req.body);
    if (!task) {
      throw new AppError(404, 'Task not found');
    }

    res.status(200).json({ success: true, data: task });
  });

  deleteTask = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user;
    if (!user) {
      throw new AppError(401, 'Unauthorized');
    }

    const deleted = await this.taskService.deleteTask(Number(req.params.id), user.id, user.role);
    if (!deleted) {
      throw new AppError(404, 'Task not found');
    }

    res.status(200).json({ success: true, data: { deleted: true } });
  });
}
