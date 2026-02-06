/**
 * Database Service
 * TaskOwl - JSON-based storage
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '../../data');
const TASKS_FILE = join(DATA_DIR, 'tasks.json');
const GROUPS_FILE = join(DATA_DIR, 'groups.json');

// Default data
const DEFAULT_GROUPS = [
  { id: 'default', name: 'Genel', color: '#6b7280', icon: '📋', position: 0, created_at: Date.now(), updated_at: Date.now() }
];

const DEFAULT_TASKS = [];

/**
 * Initialize database
 */
export function initDatabase() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  
  if (!existsSync(GROUPS_FILE)) {
    writeFileSync(GROUPS_FILE, JSON.stringify(DEFAULT_GROUPS, null, 2));
  }
  if (!existsSync(TASKS_FILE)) {
    writeFileSync(TASKS_FILE, JSON.stringify(DEFAULT_TASKS, null, 2));
  }
  
  console.log('📦 TaskOwl database initialized (JSON mode)');
}

// ============ Helpers ============

function readJSON(file, defaultValue) {
  try {
    return JSON.parse(readFileSync(file, 'utf-8'));
  } catch {
    return defaultValue;
  }
}

function writeJSON(file, data) {
  writeFileSync(file, JSON.stringify(data, null, 2));
}

// ============ GROUPS ============

export function getAllGroups() {
  const groups = readJSON(GROUPS_FILE, DEFAULT_GROUPS);
  const tasks = readJSON(TASKS_FILE, []);
  
  return groups.map(g => ({
    ...g,
    task_count: tasks.filter(t => t.group_id === g.id && t.status !== 'archived').length
  })).sort((a, b) => a.position - b.position);
}

export function getGroup(id) {
  const groups = readJSON(GROUPS_FILE, []);
  return groups.find(g => g.id === id) || null;
}

export function createGroup({ name, color, icon }) {
  const groups = readJSON(GROUPS_FILE, []);
  const position = Math.max(...groups.map(g => g.position), -1) + 1;
  
  const newGroup = {
    id: `grp_${Date.now()}`,
    name,
    color: color || '#3b82f6',
    icon: icon || '📁',
    position,
    created_at: Date.now(),
    updated_at: Date.now()
  };
  
  groups.push(newGroup);
  writeJSON(GROUPS_FILE, groups);
  return newGroup;
}

export function updateGroup(id, updates) {
  const groups = readJSON(GROUPS_FILE, []);
  const index = groups.findIndex(g => g.id === id);
  if (index === -1) return null;
  
  groups[index] = { ...groups[index], ...updates, updated_at: Date.now() };
  writeJSON(GROUPS_FILE, groups);
  return groups[index];
}

export function deleteGroup(id) {
  if (id === 'default') return false;
  
  let groups = readJSON(GROUPS_FILE, []);
  groups = groups.filter(g => g.id !== id);
  writeJSON(GROUPS_FILE, groups);
  
  // Move tasks to default
  let tasks = readJSON(TASKS_FILE, []);
  tasks = tasks.map(t => t.group_id === id ? { ...t, group_id: 'default' } : t);
  writeJSON(TASKS_FILE, tasks);
  
  return true;
}

// ============ TASKS ============

export function getAllTasks(filters = {}) {
  let tasks = readJSON(TASKS_FILE, []);
  
  if (filters.groupId) {
    tasks = tasks.filter(t => t.group_id === filters.groupId);
  }
  if (filters.status) {
    tasks = tasks.filter(t => t.status === filters.status);
  }
  if (filters.priority) {
    tasks = tasks.filter(t => t.priority === filters.priority);
  }
  if (filters.excludeArchived !== false) {
    tasks = tasks.filter(t => t.status !== 'archived');
  }
  
  return tasks.sort((a, b) => a.position - b.position || b.created_at - a.created_at);
}

export function getTask(id) {
  const tasks = readJSON(TASKS_FILE, []);
  return tasks.find(t => t.id === id) || null;
}

export function createTask({ title, description, groupId, priority, dueDate, tags }) {
  const tasks = readJSON(TASKS_FILE, []);
  const position = Math.max(...tasks.map(t => t.position), -1) + 1;
  
  const newTask = {
    id: `task_${Date.now()}`,
    title,
    description: description || null,
    group_id: groupId || 'default',
    priority: priority || 'medium',
    status: 'todo',
    due_date: dueDate || null,
    reminder_at: null,
    reminder_sent: 0,
    tags: tags || [],
    position,
    created_at: Date.now(),
    updated_at: Date.now(),
    completed_at: null
  };
  
  tasks.push(newTask);
  writeJSON(TASKS_FILE, tasks);
  return newTask;
}

export function updateTask(id, updates) {
  const tasks = readJSON(TASKS_FILE, []);
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return null;
  
  const task = tasks[index];
  
  // Handle completion
  let completed_at = task.completed_at;
  if (updates.status === 'done' && task.status !== 'done') {
    completed_at = Date.now();
  } else if (updates.status && updates.status !== 'done') {
    completed_at = null;
  }
  
  tasks[index] = { 
    ...task, 
    ...updates, 
    completed_at,
    updated_at: Date.now() 
  };
  
  writeJSON(TASKS_FILE, tasks);
  return tasks[index];
}

export function deleteTask(id) {
  let tasks = readJSON(TASKS_FILE, []);
  const task = tasks.find(t => t.id === id);
  if (!task) return null;
  
  tasks = tasks.filter(t => t.id !== id);
  writeJSON(TASKS_FILE, tasks);
  return task;
}

export function archiveTask(id) {
  return updateTask(id, { status: 'archived' });
}

// ============ REMINDERS ============

export function getUpcomingReminders(withinMs = 3600000) {
  const now = Date.now();
  const until = now + withinMs;
  const tasks = readJSON(TASKS_FILE, []);
  
  return tasks.filter(t => 
    t.reminder_at && 
    t.reminder_at <= until && 
    t.reminder_at > now - 60000 &&
    !t.reminder_sent &&
    t.status !== 'done' && 
    t.status !== 'archived'
  );
}

export function getDueSoonTasks(withinMs = 86400000) {
  const now = Date.now();
  const until = now + withinMs;
  const tasks = readJSON(TASKS_FILE, []);
  
  return tasks.filter(t => 
    t.due_date && 
    t.due_date <= until &&
    t.status !== 'done' && 
    t.status !== 'archived'
  ).sort((a, b) => a.due_date - b.due_date);
}

export function markReminderSent(id) {
  updateTask(id, { reminder_sent: 1 });
}

// ============ STATS ============

export function getStats() {
  const tasks = readJSON(TASKS_FILE, []);
  const now = Date.now();
  
  return {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
    archived: tasks.filter(t => t.status === 'archived').length,
    urgent: tasks.filter(t => t.priority === 'urgent' && t.status !== 'done' && t.status !== 'archived').length,
    overdue: tasks.filter(t => t.due_date && t.due_date < now && t.status !== 'done' && t.status !== 'archived').length
  };
}
