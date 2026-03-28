import { Request, Response } from 'express';
import { WorkspaceService } from '../services/workspace.service';

export const getMyWorkspaces = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const workspaces = await WorkspaceService.getWorkspacesByUser(userId);
    res.status(200).json(workspaces);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createWorkspace = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { name } = req.body;
    const workspace = await WorkspaceService.createWorkspace(name, userId);
    res.status(201).json(workspace);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};