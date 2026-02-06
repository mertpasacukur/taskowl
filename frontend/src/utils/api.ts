/**
 * API Utilities
 * TaskOwl - Backend API çağrıları
 */

// Dinamik API URL - localhost veya Tailscale IP'ye göre
const getApiBase = () => {
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    return 'http://localhost:3002/api';
  }
  // Tailscale veya network erişimi
  return `http://${host}:3002/api`;
};

const API_BASE = getApiBase();

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
  message?: string;
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });
    return await response.json();
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// ============ Types ============

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'archived';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  group_id: string | null;
  priority: Priority;
  status: TaskStatus;
  due_date: number | null;
  reminder_at: number | null;
  tags: string[];
  position: number;
  created_at: number;
  updated_at: number;
  completed_at: number | null;
}

export interface Group {
  id: string;
  name: string;
  color: string;
  icon: string;
  position: number;
  task_count?: number;
  created_at: number;
  updated_at: number;
}

export interface Stats {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
  archived: number;
  urgent: number;
  overdue: number;
  dueSoonCount?: number;
}

// ============ Task APIs ============

export async function getTasks(filters?: {
  groupId?: string;
  status?: TaskStatus;
  priority?: Priority;
  includeArchived?: boolean;
}): Promise<Task[]> {
  const params = new URLSearchParams();
  if (filters?.groupId) params.set('groupId', filters.groupId);
  if (filters?.status) params.set('status', filters.status);
  if (filters?.priority) params.set('priority', filters.priority);
  if (filters?.includeArchived) params.set('includeArchived', 'true');
  
  const query = params.toString() ? `?${params}` : '';
  const res = await fetchApi<Task[]>(`/tasks${query}`);
  return res.data || [];
}

export async function getTask(id: string): Promise<Task | null> {
  const res = await fetchApi<Task>(`/tasks/${id}`);
  return res.data || null;
}

export async function createTask(task: {
  title: string;
  description?: string;
  groupId?: string;
  priority?: Priority;
  dueDate?: Date | null;
  tags?: string[];
}): Promise<Task | null> {
  const res = await fetchApi<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify({
      ...task,
      dueDate: task.dueDate?.toISOString()
    }),
  });
  return res.data || null;
}

export async function updateTask(id: string, updates: {
  title?: string;
  description?: string;
  groupId?: string;
  priority?: Priority;
  status?: TaskStatus;
  dueDate?: Date | null;
  reminderAt?: Date | null;
  tags?: string[];
  position?: number;
}): Promise<Task | null> {
  const res = await fetchApi<Task>(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      ...updates,
      dueDate: updates.dueDate?.toISOString(),
      reminderAt: updates.reminderAt?.toISOString()
    }),
  });
  return res.data || null;
}

export async function deleteTask(id: string): Promise<boolean> {
  const res = await fetchApi(`/tasks/${id}`, { method: 'DELETE' });
  return res.success;
}

export async function completeTask(id: string): Promise<Task | null> {
  const res = await fetchApi<Task>(`/tasks/${id}/complete`, { method: 'POST' });
  return res.data || null;
}

export async function archiveTask(id: string): Promise<Task | null> {
  const res = await fetchApi<Task>(`/tasks/${id}/archive`, { method: 'POST' });
  return res.data || null;
}

export async function getStats(): Promise<Stats | null> {
  const res = await fetchApi<Stats>('/tasks/stats');
  return res.data || null;
}

export async function getDueSoonTasks(hours = 48): Promise<Task[]> {
  const res = await fetchApi<Task[]>(`/tasks/due-soon?hours=${hours}`);
  return res.data || [];
}

// ============ Group APIs ============

export async function getGroups(): Promise<Group[]> {
  const res = await fetchApi<Group[]>('/groups');
  return res.data || [];
}

export async function getGroup(id: string): Promise<{ group: Group; tasks: Task[] } | null> {
  const res = await fetchApi<{ group: Group; tasks: Task[] }>(`/groups/${id}`);
  return res.data || null;
}

export async function createGroup(group: {
  name: string;
  color?: string;
  icon?: string;
}): Promise<Group | null> {
  const res = await fetchApi<Group>('/groups', {
    method: 'POST',
    body: JSON.stringify(group),
  });
  return res.data || null;
}

export async function updateGroup(id: string, updates: {
  name?: string;
  color?: string;
  icon?: string;
  position?: number;
}): Promise<Group | null> {
  const res = await fetchApi<Group>(`/groups/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
  return res.data || null;
}

export async function deleteGroup(id: string): Promise<boolean> {
  const res = await fetchApi(`/groups/${id}`, { method: 'DELETE' });
  return res.success;
}

// ============ Health ============

export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/health`);
    const data = await response.json();
    return data.status === 'ok';
  } catch {
    return false;
  }
}
