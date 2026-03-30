import { Router } from 'express';
import { 
  getProjects, 
  createProject, 
  getProjectDetails, 
  updateProject, 
  deleteProject 
} from '../controllers/project.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.use(requireAuth);

router.get('/workspace/:workspaceId', getProjects);
router.post('/workspace/:workspaceId', createProject);
router.get('/:projectId', getProjectDetails);
router.patch('/:projectId', updateProject);
router.delete('/:projectId', deleteProject);

export default router;