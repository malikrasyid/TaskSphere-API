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
  static async createTask(
    projectId: string, 
    title: string, 
    description: string | undefined, 
    status: string, 
    priority: string,
    reporterId: string,           
    assigneeId: string | null     
  ) {
    const query = `
      INSERT INTO tasks (project_id, title, description, status, priority, reporter_id, assignee_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [projectId, title, description, status, priority, reporterId, assigneeId]);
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

  static async getMyTasksInWorkspace(workspaceId: string, userId: string) {
    const query = `
      SELECT t.*, p.name as project_name 
      FROM tasks t
      INNER JOIN projects p ON t.project_id = p.id
      WHERE p.workspace_id = $1 
      AND (t.assignee_id = $2 OR t.reporter_id = $2)
      ORDER BY t.created_at DESC;
    `;
    const { rows } = await pool.query(query, [workspaceId, userId]);
    return rows;
  }
}