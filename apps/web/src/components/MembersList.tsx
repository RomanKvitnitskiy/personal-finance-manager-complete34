'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

const ROLE_LABELS: Record<string, string> = {
  owner: 'Власник',
  admin: 'Адмін',
  member: 'Учасник',
};

export function MembersList({
  family,
  currentUserId,
  onUpdated,
}: {
  family: any;
  currentUserId?: string;
  onUpdated?: () => void;
}) {
  const { token } = useAuthStore();
  const [loadingMemberId, setLoadingMemberId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isOwner = family.ownerId?._id === currentUserId || family.ownerId === currentUserId;

  const handleRemove = async (memberId: string) => {
    if (!token) return;
    try {
      setLoadingMemberId(memberId);
      setError(null);
      await api.delete(`/family/${family._id}/members/${memberId}`);
      onUpdated?.();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося видалити учасника.');
    } finally {
      setLoadingMemberId(null);
    }
  };

  const handleRoleChange = async (memberId: string, role: 'owner' | 'admin' | 'member') => {
    if (!token) return;
    try {
      setLoadingMemberId(memberId);
      setError(null);
      await api.patch(`/family/${family._id}/members/role`, { memberId, role });
      onUpdated?.();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося змінити роль.');
    } finally {
      setLoadingMemberId(null);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 space-y-3">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded px-3 py-2">
          {error}
        </div>
      )}

      <ul className="divide-y divide-gray-100 text-xs">
        {family.members.map((m: any) => {
          const memberId = m.userId?._id || m.userId;
          const isCurrentUser = memberId === currentUserId;
          const canManage = isOwner && !isCurrentUser && memberId !== family.ownerId;

          return (
            <li key={memberId} className="py-2 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-gray-800">
                  {m.userId?.name || m.userId?.email || 'Користувач'}
                  {isCurrentUser && <span className="text-[10px] text-indigo-500 ml-1">(це ви)</span>}
                </p>
                <p className="text-[11px] text-gray-500">
                  {m.userId?.email}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700">
                  {ROLE_LABELS[m.role] || m.role}
                </span>
                {canManage && (
                  <>
                    <select
                      className="rounded-md border border-gray-200 bg-white text-[11px] px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={m.role}
                      onChange={(e) =>
                        handleRoleChange(memberId, e.target.value as 'owner' | 'admin' | 'member')
                      }
                      disabled={loadingMemberId === memberId}
                    >
                      <option value="admin">Адмін</option>
                      <option value="member">Учасник</option>
                    </select>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => handleRemove(memberId)}
                      disabled={loadingMemberId === memberId}
                    >
                      Видалити
                    </Button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}