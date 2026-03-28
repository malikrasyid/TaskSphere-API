import { Router } from 'express';
import { getComments, createComment, updateComment, deleteComment } from '../controllers/comment.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();
router.use(requireAuth);

router.get('/task/:taskId', getComments);
router.post('/task/:taskId', createComment);
router.patch('/:commentId', updateComment);
router.delete('/:commentId', deleteComment);

export default router;