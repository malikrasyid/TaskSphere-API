import { Request, Response } from 'express';
import { ProjectService } from '../services/project.service';

export const getProjects = async (req: Request, res: Response) => {
  try {
    const { workspaceId } = req.params;
    const projects = await ProjectService.getProjectsByWorkspace(workspaceId);
    res.status(200).json(projects);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createProject = async (req: Request, res: Response) => {
  try {
    const { workspaceId } = req.params;
    const { name, description } = req.body;
    const project = await ProjectService.createProject(workspaceId, name, description);
    res.status(201).json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getProjectDetails = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const project = await ProjectService.getProjectById(projectId);
    res.status(200).json(project);
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};