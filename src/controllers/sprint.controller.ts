import { Request, Response } from 'express';
import { SprintService } from '../services/sprint.service';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getSprints = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { projectId } = req.params;
    const sprints = await SprintService.getSprintsByProject(projectId);
    res.status(200).json(sprints);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createSprint = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { projectId } = req.params;
    const sprint = await SprintService.createSprint({ project_id: projectId, ...req.body });
    res.status(201).json(sprint);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateSprintStatus = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { sprintId } = req.params;
    const { is_active } = req.body; // Expecting a boolean (true/false)
    
    const updatedSprint = await SprintService.updateSprintStatus(sprintId, is_active);
    res.status(200).json(updatedSprint);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};