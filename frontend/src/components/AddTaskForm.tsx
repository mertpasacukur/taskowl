/**
 * AddTaskForm Component
 * TaskOwl - Yeni task ekleme formu
 */

import { useState } from 'react';
import { Priority, Group } from '../utils/api';
import { useTasks } from '../hooks/useTasks';

interface AddTaskFormProps {
  groups: Group[];
  defaultGroupId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function AddTaskForm({ groups, defaultGroupId, onSuccess, onCancel }: AddTaskFormProps) {
  const { add } = useTasks();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [groupId, setGroupId] = useState(defaultGroupId || 'default');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Görev adı gerekli');
      return;
    }

    setLoading(true);

    const task = await add({
      title: title.trim(),
      description: description.trim() || undefined,
      groupId,
      priority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean)
    });

    setLoading(false);

    if (task) {
      setTitle('');
      setDescription('');
      setDueDate('');
      setTags('');
      onSuccess?.();
    } else {
      setError('Görev eklenemedi');
    }
  };

  const priorities: { value: Priority; label: string; emoji: string }[] = [
    { value: 'low', label: 'Düşük', emoji: '🟢' },
    { value: 'medium', label: 'Orta', emoji: '🟡' },
    { value: 'high', label: 'Yüksek', emoji: '🟠' },
    { value: 'urgent', label: 'Acil', emoji: '🔴' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div>
        <label className="block text-sm text-gray-400 mb-1">Görev Adı *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ne yapılacak?"
          autoFocus
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm text-gray-400 mb-1">Açıklama</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detaylar (opsiyonel)"
          rows={2}
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
        />
      </div>

      {/* Group & Priority Row */}
      <div className="grid grid-cols-2 gap-3">
        {/* Group */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Grup</label>
          <select
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          >
            {groups.map(g => (
              <option key={g.id} value={g.id}>
                {g.icon} {g.name}
              </option>
            ))}
          </select>
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Öncelik</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          >
            {priorities.map(p => (
              <option key={p.value} value={p.value}>
                {p.emoji} {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Due Date */}
      <div>
        <label className="block text-sm text-gray-400 mb-1">Bitiş Tarihi</label>
        <input
          type="datetime-local"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm text-gray-400 mb-1">Etiketler</label>
        <input
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="etiket1, etiket2, ..."
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
          ⚠️ {error}
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          {loading ? '⏳ Ekleniyor...' : '✓ Ekle'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
          >
            İptal
          </button>
        )}
      </div>
    </form>
  );
}

/**
 * Quick add inline form
 */
export function QuickAddTask({ groups, onAdd }: { groups: Group[]; onAdd: () => void }) {
  const [title, setTitle] = useState('');
  const { add } = useTasks();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await add({ title: title.trim() });
    setTitle('');
    onAdd();
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="+ Hızlı görev ekle..."
        className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
      />
      <button
        type="submit"
        disabled={!title.trim()}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white rounded-lg transition-colors"
      >
        Ekle
      </button>
    </form>
  );
}
