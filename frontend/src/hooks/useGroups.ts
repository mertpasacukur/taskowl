/**
 * useGroups Hook
 * TaskOwl - Grup verisi hook'u
 */

import { useState, useEffect, useCallback } from 'react';
import { getGroups, createGroup, updateGroup, deleteGroup, Group } from '../utils/api';

export function useGroups() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = useCallback(async () => {
    try {
      const data = await getGroups();
      setGroups(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch groups');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const refresh = useCallback(() => {
    setLoading(true);
    fetchGroups();
  }, [fetchGroups]);

  const add = useCallback(async (group: { name: string; color?: string; icon?: string }) => {
    const newGroup = await createGroup(group);
    if (newGroup) {
      await fetchGroups();
      return newGroup;
    }
    return null;
  }, [fetchGroups]);

  const update = useCallback(async (id: string, updates: Parameters<typeof updateGroup>[1]) => {
    const updated = await updateGroup(id, updates);
    if (updated) {
      await fetchGroups();
      return updated;
    }
    return null;
  }, [fetchGroups]);

  const remove = useCallback(async (id: string) => {
    const success = await deleteGroup(id);
    if (success) {
      await fetchGroups();
    }
    return success;
  }, [fetchGroups]);

  return {
    groups,
    loading,
    error,
    refresh,
    add,
    update,
    remove,
  };
}
