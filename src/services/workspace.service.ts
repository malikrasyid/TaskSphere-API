// src/services/workspace.service.ts
import { pool } from '../config/db';
import { Workspace } from '../models/types';

export class WorkspaceService {
  
  // Get all workspaces where the user is the owner
  static async getWorkspacesByUser(userId: string): Promise<Workspace[]> {
    const query = `
      SELECT * FROM workspaces 
      WHERE owner_id = $1 
      ORDER BY created_at DESC;
    `;
    const { rows } = await pool.query(query, [userId]);
    return rows;
  }

  // Create a new workspace
  static async createWorkspace(name: string, ownerId: string): Promise<Workspace> {
    const query = `
      INSERT INTO workspaces (name, owner_id)
      VALUES ($1, $2)
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [name, ownerId]);
    return rows[0];
  }
}