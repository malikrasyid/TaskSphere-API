// --- ENUMS ---

export enum TaskStatus {
  BACKLOG = 'BACKLOG',
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW = 'IN_REVIEW',
  DONE = 'DONE',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

// --- CORE ENTITIES ---

export interface User {
  id: string; // UUID (Matches Supabase auth.users)
  full_name: string;
  avatar_url?: string;
  created_at: Date;
}

export interface Workspace {
  id: string; // UUID
  name: string;
  owner_id: string; // References User.id
  created_at: Date;
}

export interface Project {
  id: string; // UUID
  workspace_id: string; // References Workspace.id
  name: string;
  description?: string;
  created_at: Date;
}

export interface Sprint {
  id: string; // UUID
  project_id: string; // References Project.id
  name: string;
  start_date?: Date;
  end_date?: Date;
  is_active: boolean;
  created_at: Date;
}

export interface Task {
  id: string; // UUID
  project_id: string; // References Project.id
  sprint_id?: string | null; // References Sprint.id (null if in backlog)
  assignee_id?: string | null; // References User.id
  reporter_id?: string | null; // References User.id
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  story_points: number;
  created_at: Date;
  updated_at: Date;
}

export interface Subtask {
  id: string; // UUID
  task_id: string; // References Task.id
  title: string;
  is_completed: boolean;
  created_at: Date;
}

export interface Comment {
  id: string; // UUID
  task_id: string; // References Task.id
  user_id: string; // References User.id
  content: string;
  created_at: Date;
  updated_at: Date;
}