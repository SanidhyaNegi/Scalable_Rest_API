import { Router } from 'express';
import { TaskController } from '../controllers/taskController';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validateRequest';
import { createTaskSchema, updateTaskSchema } from '../schemas/taskSchemas';

const router = Router();
const taskController = new TaskController();

router.use(authenticateJWT);

router.get('/', taskController.getTasks);
router.get('/:id', taskController.getTaskById);
router.post('/', validateRequest(createTaskSchema), taskController.createTask);
router.put('/:id', validateRequest(updateTaskSchema), taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

export default router;
