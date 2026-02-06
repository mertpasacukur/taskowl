/**
 * TaskCard Component
 * TaskOwl - Task kartı
 */

import { Task, Priority } from '../utils/api';

interface TaskCardProps {
  task: Task;
  onComplete?: (id: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (id: string) => void;
}

const priorityConfig: Record<Priority, { label: string; emoji: string; class: string }> = {
  low: { label: 'Düşük', emoji: '🟢', class: 'priority-low' },
  medium: { label: 'Orta', emoji: '🟡', class: 'priority-medium' },
  high: { label: 'Yüksek', emoji: '🟠', class: 'priority-high' },
  urgent: { label: 'Acil', emoji: '🔴', class: 'priority-urgent' },
};

const statusConfig = {
  todo: { label: 'Bekliyor', emoji: '⏳' },
  in_progress: { label: 'Devam Ediyor', emoji: '🔄' },
  done: { label: 'Tamamlandı', emoji: '✅' },
  archived: { label: 'Arşivlendi', emoji: '📦' },
};

export function TaskCard({ task, onComplete, onEdit, onDelete }: TaskCardProps) {
  const priority = priorityConfig[task.priority];
  const status = statusConfig[task.status];
  const isCompleted = task.status === 'done';
  const isOverdue = task.due_date && task.due_date < Date.now() && !isCompleted;

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return 'Bugün';
    if (date.toDateString() === tomorrow.toDateString()) return 'Yarın';
    
    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  };

  return (
    <div 
      className={`
        task-card bg-gray-800 rounded-xl p-4 border border-gray-700
        ${isCompleted ? 'opacity-60' : ''}
        ${isOverdue ? 'overdue border-red-500/30' : ''}
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Checkbox */}
          <button
            onClick={() => onComplete?.(task.id)}
            disabled={isCompleted}
            className={`
              mt-1 w-5 h-5 rounded border-2 flex items-center justify-center
              transition-colors flex-shrink-0
              ${isCompleted 
                ? 'bg-green-500 border-green-500 text-white' 
                : 'border-gray-600 hover:border-gray-400'
              }
            `}
          >
            {isCompleted && <span className="text-xs">✓</span>}
          </button>

          {/* Title & Description */}
          <div className="flex-1 min-w-0">
            <h3 className={`font-medium text-white ${isCompleted ? 'line-through' : ''}`}>
              {task.title}
            </h3>
            {task.description && (
              <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {onEdit && (
            <button
              onClick={() => onEdit(task)}
              className="p-1.5 text-gray-500 hover:text-white transition-colors"
              title="Düzenle"
            >
              ✏️
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(task.id)}
              className="p-1.5 text-gray-500 hover:text-red-400 transition-colors"
              title="Sil"
            >
              🗑️
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        {/* Priority */}
        <span className={`text-xs px-2 py-0.5 rounded ${priority.class}`}>
          {priority.emoji} {priority.label}
        </span>

        {/* Due Date */}
        {task.due_date && (
          <span className={`text-xs px-2 py-0.5 rounded ${
            isOverdue ? 'bg-red-500/20 text-red-400' : 'bg-gray-700 text-gray-400'
          }`}>
            📅 {formatDate(task.due_date)}
          </span>
        )}

        {/* Tags */}
        {task.tags.length > 0 && (
          <div className="flex gap-1">
            {task.tags.slice(0, 3).map((tag, i) => (
              <span key={i} className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">
                #{tag}
              </span>
            ))}
            {task.tags.length > 3 && (
              <span className="text-xs text-gray-500">+{task.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Compact task row for lists
 */
export function TaskRow({ task, onComplete }: { task: Task; onComplete?: (id: string) => void }) {
  const priority = priorityConfig[task.priority];
  const isCompleted = task.status === 'done';
  const isOverdue = task.due_date && task.due_date < Date.now() && !isCompleted;

  return (
    <div className={`
      flex items-center gap-3 py-2 px-3 rounded-lg
      ${isCompleted ? 'opacity-50' : ''}
      ${isOverdue ? 'bg-red-500/10' : 'hover:bg-gray-800'}
    `}>
      <button
        onClick={() => onComplete?.(task.id)}
        disabled={isCompleted}
        className={`
          w-4 h-4 rounded border flex-shrink-0
          ${isCompleted ? 'bg-green-500 border-green-500' : 'border-gray-600'}
        `}
      >
        {isCompleted && <span className="text-xs text-white">✓</span>}
      </button>
      
      <span className="text-sm flex-shrink-0">{priority.emoji}</span>
      
      <span className={`flex-1 truncate ${isCompleted ? 'line-through text-gray-500' : 'text-white'}`}>
        {task.title}
      </span>
      
      {task.due_date && (
        <span className={`text-xs ${isOverdue ? 'text-red-400' : 'text-gray-500'}`}>
          {new Date(task.due_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
        </span>
      )}
    </div>
  );
}
