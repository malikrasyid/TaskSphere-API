import { Router } from 'express';
import { getSprints, createSprint, updateSprintStatus } from '../controllers/sprint.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();
router.use(requireAuth);

router.get('/project/:projectId', getSprints);
router.post('/project/:projectId', createSprint);
router.patch('/:sprintId/status', updateSprintStatus); // PATCH is best for partial updates

export default router;