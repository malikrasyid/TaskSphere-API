import { pool } from '../config/db';
import { Sprint } from '../models/types';

export class SprintService {
  
  // Get all sprints for a project
  static async getSprintsByProject(projectId: string): Promise<Sprint[]> {
    const query = `
      SELECT * FROM sprints 
      WHERE project_id = $1 
      ORDER BY start_date ASC;
    `;
    const { rows } = await pool.query(query, [projectId]);
    return rows;
  }

  // Create a new sprint
  static async createSprint(data: {
    project_id: string;
    name: string;
    start_date?: Date;
    end_date?: Date;
  }): Promise<Sprint> {
    const query = `
      INSERT INTO sprints (project_id, name, start_date, end_date)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const values = [data.project_id, data.name, data.start_date || null, data.end_date || null];
    const { rows } = await pool.query(query, values);
    return rows[0];
  }

  // Start or Complete a sprint
  static async updateSprintStatus(sprintId: string, isActive: boolean): Promise<Sprint> {
    const query = `
      UPDATE sprints 
      SET is_active = $1
      WHERE id = $2
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [isActive, sprintId]);
    return rows[0];
  }
}