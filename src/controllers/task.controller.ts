import { Response } from 'express';
import { TaskService } from '../services/task.service';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { projectId } = req.params;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const tasks = await TaskService.getTasksByProject(projectId);
    res.status(200).json(tasks);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    
    // Extract assigneeId from the frontend body request!
    const { title, description, status, priority, assigneeId } = req.body; 
    
    // The logged-in user is explicitly the REPORTER
    const reporterId = req.user?.id;

    if (!reporterId) return res.status(401).json({ error: 'Unauthorized' });

    const task = await TaskService.createTask(
      projectId, 
      title, 
      description, 
      status, 
      priority, 
      reporterId,           
      assigneeId || null    
    );
    
    res.status(201).json(task);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const assignTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { taskId } = req.params;
    const { assignee_id } = req.body; // The Supabase UUID of the developer being assigned
    
    const updatedTask = await TaskService.assignTask(taskId, assignee_id);
    res.status(200).json(updatedTask);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getMyTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { workspaceId } = req.params;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const tasks = await TaskService.getMyTasksInWorkspace(workspaceId, userId);
    res.status(200).json(tasks);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};