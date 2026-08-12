import { Router } from 'express';
import * as taskController from '../controllers/taskController.js';
import {
  validateCreateTask,
  validateUpdateStatus,
  validateListQuery
} from '../middleware/validate.js';

const router = Router();

router.post('/', validateCreateTask, taskController.createTask);
router.get('/', validateListQuery, taskController.getTasks);
router.get('/next', taskController.getNextTask);
router.patch('/:id/status', validateUpdateStatus, taskController.updateTaskStatus);
router.delete('/:id', taskController.deleteTask);

export default router;
