/**
 * Telegram Notification Service
 * TaskOwl - Task bildirimleri
 */

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const TELEGRAM_API = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}`;

/**
 * Telegram mesajı gönder
 */
export async function sendMessage(text, options = {}) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn('⚠️ Telegram credentials not configured');
    return null;
  }

  try {
    const response = await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text,
        parse_mode: options.parseMode || 'HTML',
        disable_notification: options.silent || false,
        ...options
      })
    });

    const data = await response.json();
    
    if (!data.ok) {
      console.error('Telegram error:', data.description);
      return null;
    }

    return data.result;
  } catch (error) {
    console.error('Telegram send error:', error.message);
    return null;
  }
}

/**
 * Task hatırlatıcı bildirimi
 */
export async function sendTaskReminder(task) {
  const priorityEmoji = {
    low: '🟢',
    medium: '🟡',
    high: '🟠',
    urgent: '🔴'
  };

  const emoji = priorityEmoji[task.priority] || '📋';
  
  let dueText = '';
  if (task.due_date) {
    const dueDate = new Date(task.due_date);
    dueText = `\n📅 Bitiş: <b>${dueDate.toLocaleDateString('tr-TR')}</b>`;
  }

  const message = `
⏰ <b>Hatırlatıcı!</b>

${emoji} <b>${task.title}</b>
${task.description ? `\n📝 ${task.description}` : ''}${dueText}

<i>— TaskOwl 🦉</i>
  `.trim();

  return sendMessage(message);
}

/**
 * Deadline yaklaşıyor bildirimi
 */
export async function sendDeadlineWarning(task, hoursLeft) {
  const urgency = hoursLeft <= 2 ? '🚨' : hoursLeft <= 24 ? '⚠️' : '📅';
  
  const message = `
${urgency} <b>Deadline Yaklaşıyor!</b>

📋 <b>${task.title}</b>
⏳ Kalan süre: <b>${hoursLeft} saat</b>

<i>— TaskOwl 🦉</i>
  `.trim();

  return sendMessage(message);
}

/**
 * Günlük özet bildirimi
 */
export async function sendDailySummary(stats, dueSoonTasks) {
  let taskList = '';
  if (dueSoonTasks.length > 0) {
    taskList = '\n\n<b>Bugün/Yarın bitecekler:</b>\n' + 
      dueSoonTasks.slice(0, 5).map(t => `• ${t.title}`).join('\n');
  }

  const message = `
🌅 <b>Günlük TaskOwl Özeti</b>

📊 <b>Durum:</b>
• Bekleyen: ${stats.todo}
• Devam eden: ${stats.in_progress}
• Tamamlanan: ${stats.done}
${stats.urgent > 0 ? `• 🔴 Acil: ${stats.urgent}` : ''}
${stats.overdue > 0 ? `• ⚠️ Gecikmiş: ${stats.overdue}` : ''}${taskList}

<i>— TaskOwl 🦉</i>
  `.trim();

  return sendMessage(message);
}

/**
 * Task tamamlandı bildirimi
 */
export async function sendTaskCompleted(task) {
  const message = `
✅ <b>Tamamlandı!</b>

📋 ${task.title}

<i>Aferin! — TaskOwl 🦉</i>
  `.trim();

  return sendMessage(message, { silent: true });
}

/**
 * Telegram yapılandırmasını kontrol et
 */
export function isConfigured() {
  return !!(TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID);
}
