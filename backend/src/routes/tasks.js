/**
 * Tasks Router
 * TaskOwl - Task CRUD endpoint'leri
 */

import { Router } from 'express';
import {
  getAllTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  archiveTask,
  getStats,
  getDueSoonTasks
} from '../services/database.js';
import { sendTaskCompleted } from '../services/telegram.js';

export const tasksRouter = Router();

/**
 * GET /api/tasks
 * Tüm taskları getir (filtreleme destekli)
 */
tasksRouter.get('/', (req, res) => {
  try {
    const { groupId, status, priority, includeArchived } = req.query;
    
    const tasks = getAllTasks({
      groupId,
      status,
      priority,
      excludeArchived: includeArchived !== 'true'
    });

    res.json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/tasks/stats
 * Task istatistikleri
 */
tasksRouter.get('/stats', (req, res) => {
  try {
    const stats = getStats();
    const dueSoon = getDueSoonTasks(86400000); // 24 saat

    res.json({
      success: true,
      data: {
        ...stats,
        dueSoonCount: dueSoon.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/tasks/due-soon
 * Yaklaşan deadline'lar
 */
tasksRouter.get('/due-soon', (req, res) => {
  try {
    const { hours = 48 } = req.query;
    const tasks = getDueSoonTasks(parseInt(hours) * 3600000);

    res.json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/tasks/:id
 * Tek task getir
 */
tasksRouter.get('/:id', (req, res) => {
  try {
    const task = getTask(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }

    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/tasks
 * Yeni task oluştur
 */
tasksRouter.post('/', (req, res) => {
  try {
    const { title, description, groupId, priority, dueDate, tags } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Title is required'
      });
    }

    const task = createTask({
      title: title.trim(),
      description: description?.trim(),
      groupId,
      priority,
      dueDate: dueDate ? new Date(dueDate).getTime() : null,
      tags
    });

    res.status(201).json({
      success: true,
      message: 'Task created',
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * PUT /api/tasks/:id
 * Task güncelle
 */
tasksRouter.put('/:id', async (req, res) => {
  try {
    const { title, description, groupId, priority, status, dueDate, reminderAt, tags, position } = req.body;
    
    const existingTask = getTask(req.params.id);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }

    const task = updateTask(req.params.id, {
      title: title?.trim(),
      description: description?.trim(),
      groupId,
      priority,
      status,
      dueDate: dueDate ? new Date(dueDate).getTime() : undefined,
      reminderAt: reminderAt ? new Date(reminderAt).getTime() : undefined,
      tags,
      position
    });

    // Tamamlandıysa bildirim gönder
    if (status === 'done' && existingTask.status !== 'done') {
      sendTaskCompleted(task).catch(console.error);
    }

    res.json({
      success: true,
      message: 'Task updated',
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/tasks/:id
 * Task sil
 */
tasksRouter.delete('/:id', (req, res) => {
  try {
    const task = deleteTask(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }

    res.json({
      success: true,
      message: 'Task deleted',
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/tasks/:id/archive
 * Task'ı arşivle
 */
tasksRouter.post('/:id/archive', (req, res) => {
  try {
    const task = archiveTask(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }

    res.json({
      success: true,
      message: 'Task archived',
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/tasks/:id/complete
 * Task'ı tamamla (kısayol)
 */
tasksRouter.post('/:id/complete', async (req, res) => {
  try {
    const existingTask = getTask(req.params.id);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }

    const task = updateTask(req.params.id, { status: 'done' });
    
    // Bildirim gönder
    if (existingTask.status !== 'done') {
      sendTaskCompleted(task).catch(console.error);
    }

    res.json({
      success: true,
      message: 'Task completed! 🎉',
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
