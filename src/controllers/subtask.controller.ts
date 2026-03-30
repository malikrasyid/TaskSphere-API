import { Request, Response } from 'express';
import { SubtaskService } from '../services/subtask.service';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getSubtasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { taskId } = req.params;
    const subtasks = await SubtaskService.getSubtasksByTask(taskId);
    res.status(200).json(subtasks);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createSubtask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { taskId } = req.params;
    const { title } = req.body;
    const subtask = await SubtaskService.createSubtask(taskId, title);
    res.status(201).json(subtask);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const toggleSubtask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { subtaskId } = req.params;
    const { is_completed } = req.body;
    const subtask = await SubtaskService.toggleSubtaskCompletion(subtaskId, is_completed);
    res.status(200).json(subtask);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};