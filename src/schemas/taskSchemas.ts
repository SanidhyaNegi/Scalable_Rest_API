import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(100, 'Title is too long'),
  description: z.string().trim().max(1000, 'Description is too long').optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional()
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(100, 'Title is too long').optional(),
  description: z.string().trim().max(1000, 'Description is too long').optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional()
});
