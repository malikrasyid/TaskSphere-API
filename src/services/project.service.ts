import { pool } from '../config/db';
import { Project } from '../models/types';

export class ProjectService {
  
  // Fetch all projects within a specific workspace
  static async getProjectsByWorkspace(workspaceId: string): Promise<Project[]> {
    const query = `
      SELECT * FROM projects 
      WHERE workspace_id = $1 
      ORDER BY created_at DESC;
    `;
    const { rows } = await pool.query(query, [workspaceId]);
    return rows;
  }

  // Create a new project board
  static async createProject(workspaceId: string, name: string, description?: string): Promise<Project> {
    const query = `
      INSERT INTO projects (workspace_id, name, description)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [workspaceId, name, description || null]);
    return rows[0];
  }
  
  // Get a single project's details
  static async getProjectById(projectId: string): Promise<Project> {
    const query = `SELECT * FROM projects WHERE id = $1;`;
    const { rows } = await pool.query(query, [projectId]);
    if (rows.length === 0) throw new Error('Project not found');
    return rows[0];
  }
}