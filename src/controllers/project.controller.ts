import { Request, Response } from 'express';
import { ProjectService } from '../services/project.service';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getProjects = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { workspaceId } = req.params;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    
    const projects = await ProjectService.getProjectsByWorkspace(workspaceId);
    res.status(200).json(projects);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createProject = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { workspaceId } = req.params;
    const { name, description } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const project = await ProjectService.createProject(workspaceId, name, description);
    res.status(201).json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getProjectDetails = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { projectId } = req.params;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const project = await ProjectService.getProjectById(projectId);
    res.status(200).json(project);
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const updateProject = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { projectId } = req.params;
    const { name, description } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const project = await ProjectService.updateProject(projectId, name, description);
    res.status(200).json(project);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteProject = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { projectId } = req.params;
    
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    await ProjectService.deleteProject(projectId);
    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};