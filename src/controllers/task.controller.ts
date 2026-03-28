import { Request, Response } from 'express';
import { TaskService } from '../services/task.service';

export const getTasks = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const tasks = await TaskService.getTasksByProject(projectId);
    res.status(200).json(tasks);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createTask = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const reporterId = req.user!.id;
    const task = await TaskService.createTask({ 
      project_id: projectId, 
      reporter_id: reporterId, 
      ...req.body 
    });
    res.status(201).json(task);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const assignTask = async (req: Request, res: Response) => {
  try {
    const { taskId } = req.params;
    const { assignee_id } = req.body; // The Supabase UUID of the developer being assigned
    
    const updatedTask = await TaskService.assignTask(taskId, assignee_id);
    res.status(200).json(updatedTask);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};