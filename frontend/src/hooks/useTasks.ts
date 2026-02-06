/**
 * useTasks Hook
 * TaskOwl - Task verisi hook'u
 */

import { useState, useEffect, useCallback } from 'react';
import { getTasks, createTask, updateTask, deleteTask, completeTask, Task, Priority, TaskStatus } from '../utils/api';

interface UseTasksOptions {
  groupId?: string;
  status?: TaskStatus;
  refreshInterval?: number;
  autoRefresh?: boolean;
}

export function useTasks(options: UseTasksOptions = {}) {
  const { groupId, status, refreshInterval = 30000, autoRefresh = true } = options;
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      const data = await getTasks({ groupId, status });
      setTasks(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, [groupId, status]);

  useEffect(() => {
    fetchTasks();
    
    if (autoRefresh && refreshInterval > 0) {
      const interval = setInterval(fetchTasks, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [fetchTasks, autoRefresh, refreshInterval]);

  const refresh = useCallback(() => {
    setLoading(true);
    fetchTasks();
  }, [fetchTasks]);

  const add = useCallback(async (task: {
    title: string;
    description?: string;
    groupId?: string;
    priority?: Priority;
    dueDate?: Date | null;
    tags?: string[];
  }) => {
    const newTask = await createTask(task);
    if (newTask) {
      await fetchTasks();
      return newTask;
    }
    return null;
  }, [fetchTasks]);

  const update = useCallback(async (id: string, updates: Parameters<typeof updateTask>[1]) => {
    const updated = await updateTask(id, updates);
    if (updated) {
      await fetchTasks();
      return updated;
    }
    return null;
  }, [fetchTasks]);

  const remove = useCallback(async (id: string) => {
    const success = await deleteTask(id);
    if (success) {
      setTasks(tasks.filter(t => t.id !== id));
    }
    return success;
  }, [tasks]);

  const complete = useCallback(async (id: string) => {
    const completed = await completeTask(id);
    if (completed) {
      await fetchTasks();
      return completed;
    }
    return null;
  }, [fetchTasks]);

  // Derived data
  const todoTasks = tasks.filter(t => t.status === 'todo');
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress');
  const doneTasks = tasks.filter(t => t.status === 'done');
  const urgentTasks = tasks.filter(t => t.priority === 'urgent' && t.status !== 'done');

  const overdueTasks = tasks.filter(t => 
    t.due_date && t.due_date < Date.now() && t.status !== 'done' && t.status !== 'archived'
  );

  return {
    tasks,
    todoTasks,
    inProgressTasks,
    doneTasks,
    urgentTasks,
    overdueTasks,
    loading,
    error,
    refresh,
    add,
    update,
    remove,
    complete,
  };
}
