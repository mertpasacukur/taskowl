/**
 * EditTaskModal Component
 * TaskOwl - Task düzenleme modal'ı
 */

import { useState, useEffect } from 'react';
import { Task, Priority, TaskStatus, Group, updateTask } from '../utils/api';

interface EditTaskModalProps {
  task: Task;
  groups: Group[];
  onClose: () => void;
  onSave: () => void;
}

export function EditTaskModal({ task, groups, onClose, onSave }: EditTaskModalProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [groupId, setGroupId] = useState(task.group_id || 'default');
  const [dueDate, setDueDate] = useState(
    task.due_date ? new Date(task.due_date).toISOString().slice(0, 16) : ''
  );
  const [tagsInput, setTagsInput] = useState(task.tags.join(', '));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Close on escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Görev başlığı gerekli');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const tags = tagsInput
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      await updateTask(task.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        status,
        groupId: groupId === 'default' ? undefined : groupId,
        dueDate: dueDate ? new Date(dueDate) : null,
        tags,
      });

      onSave();
      onClose();
    } catch (err) {
      setError('Kaydetme hatası');
    } finally {
      setSaving(false);
    }
  };

  const priorities: { value: Priority; label: string; emoji: string; color: string }[] = [
    { value: 'low', label: 'Düşük', emoji: '🟢', color: 'border-green-500/50 bg-green-500/10' },
    { value: 'medium', label: 'Orta', emoji: '🟡', color: 'border-yellow-500/50 bg-yellow-500/10' },
    { value: 'high', label: 'Yüksek', emoji: '🟠', color: 'border-orange-500/50 bg-orange-500/10' },
    { value: 'urgent', label: 'Acil', emoji: '🔴', color: 'border-red-500/50 bg-red-500/10' },
  ];

  const statuses: { value: TaskStatus; label: string; emoji: string }[] = [
    { value: 'todo', label: 'Bekliyor', emoji: '⏳' },
    { value: 'in_progress', label: 'Devam Ediyor', emoji: '🔄' },
    { value: 'done', label: 'Tamamlandı', emoji: '✅' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative bg-[#12121a] rounded-2xl border border-[#1e1e2e] w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-[#1e1e2e]">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">✏️ Görevi Düzenle</h2>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-[#1a1a25] border border-[#2a2a3a] flex items-center justify-center text-gray-400 hover:text-white hover:border-red-500/50 transition-all"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">
              Başlık
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-[#0d0d15] border border-[#1e1e2e] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-all"
              placeholder="Görev başlığı..."
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">
              Açıklama
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-[#0d0d15] border border-[#1e1e2e] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-all resize-none"
              placeholder="Detaylar..."
            />
          </div>

          {/* Priority */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">
              Öncelik
            </label>
            <div className="grid grid-cols-4 gap-2">
              {priorities.map(p => (
                <button
                  key={p.value}
                  onClick={() => setPriority(p.value)}
                  className={`px-3 py-2 rounded-xl text-sm border transition-all text-center ${
                    priority === p.value
                      ? p.color + ' text-white'
                      : 'border-[#1e1e2e] bg-[#0d0d15] text-gray-400 hover:border-[#2a2a3a]'
                  }`}
                >
                  <span className="block text-lg mb-1">{p.emoji}</span>
                  <span className="text-xs">{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">
              Durum
            </label>
            <div className="grid grid-cols-3 gap-2">
              {statuses.map(s => (
                <button
                  key={s.value}
                  onClick={() => setStatus(s.value)}
                  className={`px-3 py-2 rounded-xl text-sm border transition-all text-center ${
                    status === s.value
                      ? 'border-indigo-500/50 bg-indigo-500/10 text-white'
                      : 'border-[#1e1e2e] bg-[#0d0d15] text-gray-400 hover:border-[#2a2a3a]'
                  }`}
                >
                  {s.emoji} {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Group */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">
              Grup
            </label>
            <select
              value={groupId}
              onChange={e => setGroupId(e.target.value)}
              className="w-full bg-[#0d0d15] border border-[#1e1e2e] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-all"
            >
              <option value="default">Genel</option>
              {groups.map(g => (
                <option key={g.id} value={g.id}>{g.icon} {g.name}</option>
              ))}
            </select>
          </div>

          {/* Due Date */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">
              Son Tarih
            </label>
            <input
              type="datetime-local"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className="w-full bg-[#0d0d15] border border-[#1e1e2e] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-all"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 block">
              Etiketler (virgülle ayır)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={e => setTagsInput(e.target.value)}
              className="w-full bg-[#0d0d15] border border-[#1e1e2e] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-all"
              placeholder="proje, önemli, coding..."
            />
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-sm text-red-400">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-[#1e1e2e] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white bg-[#1a1a25] border border-[#2a2a3a] transition-all"
          >
            İptal
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 rounded-xl text-sm text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {saving ? '⏳ Kaydediliyor...' : '💾 Kaydet'}
          </button>
        </div>
      </div>
    </div>
  );
}
