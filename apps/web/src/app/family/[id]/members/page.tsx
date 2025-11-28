'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Loader } from '@/components/ui/Loader';
import { MembersList } from '@/components/MembersList';
import api from '@/lib/api';

export default function FamilyMembersPage() {
  const params = useParams();
  const { token, user } = useAuthStore();
  const familyId = params?.id as string;

  const [family, setFamily] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFamily = async () => {
    if (!token || !familyId) return;
    try {
      setLoading(true);
      const res = await api.get(`/family/${familyId}`);
      setFamily(res.data);
      setError(null);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося завантажити учасників.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFamily();
  }, [token, familyId]);

  if (loading) {
    return (
      <div className="p-6 flex justify-center">
        <Loader />
      </div>
    );
  }

  if (error || !family) {
    return (
      <div className="p-6 text-sm text-red-600">
        {error || 'Не вдалося завантажити дані сімʼї.'}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold text-gray-900 mb-2">
        Учасники сімʼї: {family.name}
      </h1>
      <MembersList family={family} currentUserId={user?.id} onUpdated={fetchFamily} />
    </div>
  );
}