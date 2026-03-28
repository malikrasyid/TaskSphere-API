import { Router } from 'express';
import { getTasks, createTask, assignTask } from '../controllers/task.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();
router.use(requireAuth);

router.get('/project/:projectId', getTasks);
router.post('/project/:projectId', createTask);
router.patch('/:taskId/assign', assignTask);

export default router;