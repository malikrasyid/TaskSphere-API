import { pool } from '../config/db';
import { Subtask } from '../models/types';

export class SubtaskService {
  
  // Fetch all subtasks for a specific task card
  static async getSubtasksByTask(taskId: string): Promise<Subtask[]> {
    const query = `
      SELECT * FROM subtasks 
      WHERE task_id = $1 
      ORDER BY created_at ASC;
    `;
    const { rows } = await pool.query(query, [taskId]);
    return rows;
  }

  // Add a new subtask (checkbox item)
  static async createSubtask(taskId: string, title: string): Promise<Subtask> {
    const query = `
      INSERT INTO subtasks (task_id, title)
      VALUES ($1, $2)
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [taskId, title]);
    return rows[0];
  }

  // Toggle a subtask between checked and unchecked
  static async toggleSubtaskCompletion(subtaskId: string, isCompleted: boolean): Promise<Subtask> {
    const query = `
      UPDATE subtasks 
      SET is_completed = $1
      WHERE id = $2
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [isCompleted, subtaskId]);
    if (rows.length === 0) throw new Error('Subtask not found');
    return rows[0];
  }

  // Delete a subtask
  static async deleteSubtask(subtaskId: string): Promise<void> {
    const query = `DELETE FROM subtasks WHERE id = $1;`;
    await pool.query(query, [subtaskId]);
  }
}