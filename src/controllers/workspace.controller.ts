import { Request, Response } from 'express';
import { WorkspaceService } from '../services/workspace.service';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getMyWorkspaces = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const workspaces = await WorkspaceService.getWorkspacesByUser(userId);
    res.status(200).json(workspaces);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createWorkspace = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    
    const { name } = req.body;
    const workspace = await WorkspaceService.createWorkspace(name, userId);
    res.status(201).json(workspace);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};