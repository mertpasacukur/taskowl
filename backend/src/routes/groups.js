/**
 * Groups Router
 * TaskOwl - Grup/Kategori CRUD endpoint'leri
 */

import { Router } from 'express';
import {
  getAllGroups,
  getGroup,
  createGroup,
  updateGroup,
  deleteGroup,
  getAllTasks
} from '../services/database.js';

export const groupsRouter = Router();

/**
 * GET /api/groups
 * Tüm grupları getir
 */
groupsRouter.get('/', (req, res) => {
  try {
    const groups = getAllGroups();

    res.json({
      success: true,
      count: groups.length,
      data: groups
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/groups/:id
 * Tek grup getir (tasklarıyla birlikte)
 */
groupsRouter.get('/:id', (req, res) => {
  try {
    const group = getGroup(req.params.id);
    
    if (!group) {
      return res.status(404).json({
        success: false,
        error: 'Group not found'
      });
    }

    const tasks = getAllTasks({ groupId: req.params.id });

    res.json({
      success: true,
      data: {
        ...group,
        tasks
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
 * POST /api/groups
 * Yeni grup oluştur
 */
groupsRouter.post('/', (req, res) => {
  try {
    const { name, color, icon } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Name is required'
      });
    }

    const group = createGroup({
      name: name.trim(),
      color,
      icon
    });

    res.status(201).json({
      success: true,
      message: 'Group created',
      data: group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * PUT /api/groups/:id
 * Grup güncelle
 */
groupsRouter.put('/:id', (req, res) => {
  try {
    const { name, color, icon, position } = req.body;
    
    const existingGroup = getGroup(req.params.id);
    if (!existingGroup) {
      return res.status(404).json({
        success: false,
        error: 'Group not found'
      });
    }

    const group = updateGroup(req.params.id, {
      name: name?.trim(),
      color,
      icon,
      position
    });

    res.json({
      success: true,
      message: 'Group updated',
      data: group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/groups/:id
 * Grup sil (tasklar default gruba taşınır)
 */
groupsRouter.delete('/:id', (req, res) => {
  try {
    if (req.params.id === 'default') {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete default group'
      });
    }

    const success = deleteGroup(req.params.id);
    
    if (!success) {
      return res.status(404).json({
        success: false,
        error: 'Group not found'
      });
    }

    res.json({
      success: true,
      message: 'Group deleted (tasks moved to default)'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
