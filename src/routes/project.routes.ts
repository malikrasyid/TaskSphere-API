import { Router } from 'express';
import { getMyWorkspaces, createWorkspace } from '../controllers/workspace.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', getMyWorkspaces);
router.post('/', createWorkspace);

export default router;