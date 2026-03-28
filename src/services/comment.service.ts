import { pool } from '../config/db';
import { Comment } from '../models/types';

export class CommentService {
  
  // Fetch the chat history for a specific task
  static async getCommentsByTask(taskId: string): Promise<Comment[]> {
    const query = `
      SELECT * FROM comments 
      WHERE task_id = $1 
      ORDER BY created_at ASC;
    `;
    const { rows } = await pool.query(query, [taskId]);
    return rows;
  }

  // Post a new comment
  static async addComment(taskId: string, userId: string, content: string): Promise<Comment> {
    const query = `
      INSERT INTO comments (task_id, user_id, content)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [taskId, userId, content]);
    return rows[0];
  }

  // Edit an existing comment (Must belong to the user)
  static async updateComment(commentId: string, userId: string, newContent: string): Promise<Comment> {
    const query = `
      UPDATE comments 
      SET content = $1, updated_at = NOW()
      WHERE id = $2 AND user_id = $3
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [newContent, commentId, userId]);
    if (rows.length === 0) throw new Error('Comment not found or unauthorized');
    return rows[0];
  }

  // Delete a comment (Must belong to the user)
  static async deleteComment(commentId: string, userId: string): Promise<void> {
    const query = `
      DELETE FROM comments 
      WHERE id = $1 AND user_id = $2;
    `;
    const { rowCount } = await pool.query(query, [commentId, userId]);
    // rowCount tells us if any rows were actually deleted
    if (rowCount === 0) throw new Error('Comment not found or unauthorized');
  }
}