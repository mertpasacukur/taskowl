/**
 * TaskOwl Backend
 * Kişisel İş Takip API'si
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { tasksRouter } from './routes/tasks.js';
import { groupsRouter } from './routes/groups.js';
import { initDatabase, getStats, getUpcomingReminders, markReminderSent, getDueSoonTasks } from './services/database.js';
import { isConfigured as isTelegramConfigured, sendTaskReminder, sendDeadlineWarning, sendDailySummary } from './services/telegram.js';

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// Routes
app.use('/api/tasks', tasksRouter);
app.use('/api/groups', groupsRouter);

// Health check
app.get('/api/health', (req, res) => {
  const stats = getStats();
  res.json({ 
    status: 'ok', 
    name: 'TaskOwl API', 
    version: '0.1.0',
    telegram: isTelegramConfigured(),
    stats
  });
});

// ============ Reminder System ============

let reminderInterval = null;

function startReminderChecker() {
  if (reminderInterval) return;
  
  console.log('⏰ Starting reminder checker...');
  
  // Her dakika kontrol et
  reminderInterval = setInterval(async () => {
    try {
      // Hatırlatıcıları kontrol et
      const reminders = getUpcomingReminders(60000); // 1 dakika içinde
      for (const task of reminders) {
        await sendTaskReminder(task);
        markReminderSent(task.id);
        console.log(`📬 Reminder sent for: ${task.title}`);
      }

      // Deadline uyarıları (her saat başı)
      const now = new Date();
      if (now.getMinutes() === 0) {
        const dueSoon = getDueSoonTasks(7200000); // 2 saat
        for (const task of dueSoon) {
          const hoursLeft = Math.round((task.due_date - Date.now()) / 3600000);
          if (hoursLeft <= 2) {
            await sendDeadlineWarning(task, hoursLeft);
          }
        }
      }
    } catch (error) {
      console.error('Reminder check error:', error);
    }
  }, 60000);
}

// Günlük özet endpoint'i
app.post('/api/send-daily-summary', async (req, res) => {
  try {
    const stats = getStats();
    const dueSoon = getDueSoonTasks(172800000); // 48 saat
    
    await sendDailySummary(stats, dueSoon);
    
    res.json({
      success: true,
      message: 'Daily summary sent'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Start server - 0.0.0.0 for network access
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🦉 TaskOwl API running on port ${PORT} (all interfaces)`);
  
  if (isTelegramConfigured()) {
    console.log('📱 Telegram notifications enabled');
    startReminderChecker();
  } else {
    console.log('⚠️ Telegram not configured (set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID)');
  }
});
