/**
 * Dashboard Page
 * TaskOwl - Ana sayfa
 */

import { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { useGroups } from '../hooks/useGroups';
import { TaskCard } from '../components/TaskCard';
import { AddTaskForm, QuickAddTask } from '../components/AddTaskForm';
import { GroupSidebar } from '../components/GroupSidebar';
import { EditTaskModal } from '../components/EditTaskModal';
import { Task } from '../utils/api';

export function Dashboard() {
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'todo' | 'in_progress' | 'done'>('all');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  
  const { groups, refresh: refreshGroups } = useGroups();
  const { 
    tasks, 
    urgentTasks,
    overdueTasks,
    loading, 
    refresh: refreshTasks,
    complete,
    remove
  } = useTasks({ groupId: selectedGroupId || undefined });

  const refresh = () => {
    refreshTasks();
    refreshGroups();
  };

  // Filter tasks
  const filteredTasks = tasks.filter(t => {
    if (filter === 'all') return t.status !== 'archived';
    return t.status === filter;
  });

  // Sort: urgent first, then by due date, then by creation
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    // Urgent first
    if (a.priority === 'urgent' && b.priority !== 'urgent') return -1;
    if (b.priority === 'urgent' && a.priority !== 'urgent') return 1;
    
    // Overdue first
    const aOverdue = a.due_date && a.due_date < Date.now() && a.status !== 'done';
    const bOverdue = b.due_date && b.due_date < Date.now() && b.status !== 'done';
    if (aOverdue && !bOverdue) return -1;
    if (bOverdue && !aOverdue) return 1;
    
    // Then by due date
    if (a.due_date && b.due_date) return a.due_date - b.due_date;
    if (a.due_date) return -1;
    if (b.due_date) return 1;
    
    // Then by creation (newest first)
    return b.created_at - a.created_at;
  });

  const selectedGroup = selectedGroupId 
    ? groups.find(g => g.id === selectedGroupId) 
    : null;

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Sidebar - hidden on mobile, shown on desktop */}
      <div className="w-full lg:w-64 flex-shrink-0">
        <GroupSidebar
          groups={groups}
          selectedGroupId={selectedGroupId}
          onSelectGroup={setSelectedGroupId}
          onRefresh={refresh}
        />

        {/* Alerts */}
        {(urgentTasks.length > 0 || overdueTasks.length > 0) && (
          <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-red-400 mb-2">⚠️ Dikkat</h4>
            {urgentTasks.length > 0 && (
              <p className="text-xs text-red-300">
                🔴 {urgentTasks.length} acil görev var
              </p>
            )}
            {overdueTasks.length > 0 && (
              <p className="text-xs text-red-300">
                ⏰ {overdueTasks.length} gecikmiş görev var
              </p>
            )}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {selectedGroup ? `${selectedGroup.icon} ${selectedGroup.name}` : '📋 Tüm Görevler'}
            </h2>
            <p className="text-sm text-gray-500">
              {filteredTasks.length} görev
            </p>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            {showAddForm ? '✕ Kapat' : '+ Yeni Görev'}
          </button>
        </div>

        {/* Add Task Form */}
        {showAddForm && (
          <div className="mb-6 bg-gray-800 rounded-xl p-4 border border-gray-700">
            <AddTaskForm
              groups={groups}
              defaultGroupId={selectedGroupId || 'default'}
              onSuccess={() => { setShowAddForm(false); refresh(); }}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        )}

        {/* Quick Add */}
        <div className="mb-6">
          <QuickAddTask groups={groups} onAdd={refresh} />
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-4">
          {[
            { key: 'all', label: 'Tümü' },
            { key: 'todo', label: '⏳ Bekleyen' },
            { key: 'in_progress', label: '🔄 Devam' },
            { key: 'done', label: '✅ Biten' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key as typeof filter)}
              className={`
                px-3 py-1.5 rounded-lg text-sm transition-colors
                ${filter === f.key 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-800 text-gray-400 hover:text-white'
                }
              `}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Task List */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gray-800 rounded-xl p-4 animate-pulse">
                <div className="h-5 bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : sortedTasks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-4">🦉</div>
            <p className="text-gray-400">Henüz görev yok</p>
            <p className="text-gray-600 text-sm mt-1">
              Yukarıdaki "Yeni Görev" butonuyla başla!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onComplete={async (id) => { await complete(id); refresh(); }}
                onEdit={(task) => setEditingTask(task)}
                onDelete={async (id) => { await remove(id); }}
              />
            ))}
          </div>
        )}

        {/* Stats Summary */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          <MiniStat label="Toplam" value={tasks.length} icon="📋" />
          <MiniStat label="Bekleyen" value={tasks.filter(t => t.status === 'todo').length} icon="⏳" />
          <MiniStat label="Devam Eden" value={tasks.filter(t => t.status === 'in_progress').length} icon="🔄" />
          <MiniStat label="Tamamlanan" value={tasks.filter(t => t.status === 'done').length} icon="✅" />
        </div>
      </div>

      {/* Edit Task Modal */}
      {editingTask && (
        <EditTaskModal
          task={editingTask}
          groups={groups}
          onClose={() => setEditingTask(null)}
          onSave={refresh}
        />
      )}
    </div>
  );
}

function MiniStat({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div className="bg-gray-800 rounded-xl p-3 border border-gray-700">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm">{icon}</span>
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <div className="text-xl font-bold text-white">{value}</div>
    </div>
  );
}
