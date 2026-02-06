/**
 * GroupSidebar Component
 * TaskOwl - Grup listesi sidebar'ı
 */

import { useState } from 'react';
import { Group } from '../utils/api';
import { useGroups } from '../hooks/useGroups';

interface GroupSidebarProps {
  groups: Group[];
  selectedGroupId: string | null;
  onSelectGroup: (id: string | null) => void;
  onRefresh: () => void;
}

export function GroupSidebar({ groups, selectedGroupId, onSelectGroup, onRefresh }: GroupSidebarProps) {
  const { add } = useGroups();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupIcon, setNewGroupIcon] = useState('📁');

  const handleAddGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    await add({ name: newGroupName.trim(), icon: newGroupIcon });
    setNewGroupName('');
    setNewGroupIcon('📁');
    setShowAddForm(false);
    onRefresh();
  };

  const totalTasks = groups.reduce((sum, g) => sum + (g.task_count || 0), 0);

  const icons = ['📁', '💼', '🏠', '💻', '📚', '🎯', '💡', '🔧', '🎨', '🎮', '🏃', '✈️'];

  return (
    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
        Gruplar
      </h3>

      {/* All Tasks */}
      <button
        onClick={() => onSelectGroup(null)}
        className={`
          w-full flex items-center justify-between px-3 py-2 rounded-lg mb-1
          transition-colors text-left
          ${selectedGroupId === null 
            ? 'bg-blue-600/20 text-blue-400' 
            : 'hover:bg-gray-800 text-gray-300'
          }
        `}
      >
        <span className="flex items-center gap-2">
          <span>📋</span>
          <span>Tümü</span>
        </span>
        <span className="text-xs bg-gray-800 px-2 py-0.5 rounded">
          {totalTasks}
        </span>
      </button>

      {/* Group List */}
      <div className="space-y-1">
        {groups.map(group => (
          <button
            key={group.id}
            onClick={() => onSelectGroup(group.id)}
            className={`
              w-full flex items-center justify-between px-3 py-2 rounded-lg
              transition-colors text-left
              ${selectedGroupId === group.id 
                ? 'bg-blue-600/20 text-blue-400' 
                : 'hover:bg-gray-800 text-gray-300'
              }
            `}
          >
            <span className="flex items-center gap-2">
              <span>{group.icon}</span>
              <span className="truncate">{group.name}</span>
            </span>
            {group.task_count !== undefined && group.task_count > 0 && (
              <span className="text-xs bg-gray-800 px-2 py-0.5 rounded">
                {group.task_count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Add Group */}
      <div className="mt-4 pt-4 border-t border-gray-800">
        {showAddForm ? (
          <form onSubmit={handleAddGroup} className="space-y-2">
            <div className="flex gap-2">
              <select
                value={newGroupIcon}
                onChange={(e) => setNewGroupIcon(e.target.value)}
                className="w-14 bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-center"
              >
                {icons.map(icon => (
                  <option key={icon} value={icon}>{icon}</option>
                ))}
              </select>
              <input
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Grup adı"
                autoFocus
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!newGroupName.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white text-sm py-1.5 rounded-lg"
              >
                Ekle
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 text-gray-500 hover:text-white text-sm"
              >
                İptal
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full text-sm text-gray-500 hover:text-blue-400 transition-colors text-left px-3 py-2"
          >
            + Yeni Grup
          </button>
        )}
      </div>
    </div>
  );
}
