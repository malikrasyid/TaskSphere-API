import { pool } from '../config/db';
import { Task, TaskStatus, TaskPriority } from '../models/types';

export class TaskService {
  
  // 1. Fetch all tasks for a specific board
  static async getTasksByProject(projectId: string): Promise<Task[]> {
    const query = `
      SELECT * FROM tasks 
      WHERE project_id = $1 
      ORDER BY created_at ASC;
    `;
    const { rows } = await pool.query(query, [projectId]);
    return rows;
  }

  // 2. Create a new task
  static async createTask(data: {
    project_id: string;
    reporter_id: string;
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
  }): Promise<Task> {
    const query = `
      INSERT INTO tasks (project_id, reporter_id, title, description, status, priority)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    const values = [
      data.project_id, 
      data.reporter_id, 
      data.title, 
      data.description || null, 
      data.status || TaskStatus.BACKLOG, 
      data.priority || TaskPriority.MEDIUM
    ];

    const { rows } = await pool.query(query, values);
    return rows[0];
  }

  // 3. Update task status (The drag-and-drop Kanban action)
  static async updateTaskStatus(taskId: string, newStatus: TaskStatus): Promise<Task> {
    const query = `
      UPDATE tasks 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [newStatus, taskId]);
    
    if (rows.length === 0) {
      throw new Error('Task not found');
    }
    
    return rows[0];
  }

  // 4. Assign a developer to a task
  static async assignTask(taskId: string, assigneeId: string): Promise<Task> {
    const query = `
      UPDATE tasks 
      SET assignee_id = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [assigneeId, taskId]);
    return rows[0];
  }
}