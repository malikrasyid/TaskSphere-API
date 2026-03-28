import { Request, Response } from 'express';
import { CommentService } from '../services/comment.service';

export const getComments = async (req: Request, res: Response) => {
  try {
    const { taskId } = req.params;
    const comments = await CommentService.getCommentsByTask(taskId);
    res.status(200).json(comments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Note: Creating comments is typically handled via WebSockets for the real-time feel,
// but having a REST fallback is standard practice for reliability.
export const createComment = async (req: Request, res: Response) => {
  try {
    const { taskId } = req.params;
    const userId = req.user!.id;
    const { content } = req.body;
    const comment = await CommentService.addComment(taskId, userId, content);
    res.status(201).json(comment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateComment = async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body; // The newly edited Markdown text
    const userId = req.user!.id; // Extracted from the JWT middleware
    
    const updatedComment = await CommentService.updateComment(commentId, userId, content);
    res.status(200).json(updatedComment);
  } catch (error: any) {
    // We return a 403 Forbidden here because if the service throws an error, 
    // it usually means they are trying to edit someone else's comment.
    res.status(403).json({ error: error.message }); 
  }
};

export const deleteComment = async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const userId = req.user!.id;
    await CommentService.deleteComment(commentId, userId);
    res.status(204).send(); // 204 No Content is the standard success response for a DELETE
  } catch (error: any) {
    res.status(403).json({ error: error.message });
  }
};