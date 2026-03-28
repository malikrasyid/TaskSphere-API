import { Router } from 'express';
import { getSubtasks, createSubtask, toggleSubtask } from '../controllers/subtask.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();
router.use(requireAuth);

router.get('/task/:taskId', getSubtasks);
router.post('/task/:taskId', createSubtask);
router.patch('/:subtaskId/toggle', toggleSubtask);

export default router;