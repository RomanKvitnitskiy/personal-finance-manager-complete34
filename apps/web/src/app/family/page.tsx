'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FamilyCard } from '@/components/FamilyCard';
import { FamilyForm } from '@/components/FamilyForm';
import { Button } from '@/components/ui/Button';
import { Loader } from '@/components/ui/Loader';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

export default function FamilyPage() {
  const router = useRouter();
  const { token, user } = useAuthStore();

  const [families, setFamilies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFamilies = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await api.get('/family');
      setFamilies(res.data);
      setError(null);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося завантажити сімейні групи.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFamilies();
  }, [token]);

  const handleCreated = () => {
    setCreating(false);
    fetchFamilies();
  };

  if (!token) {
    return (
      <div className="p-6">
        <p className="text-sm text-gray-500">
          Увійдіть у систему, щоб керувати сімейним бюджетом.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Сімейні бюджети</h1>
          <p className="text-sm text-gray-500">
            Створюйте сімейні групи, запрошуйте рідних і ведіть спільний бюджет.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>Нова сім'я</Button>
      </div>

      {creating && (
        <div className="bg-white shadow rounded-lg p-4 border border-gray-100">
          <FamilyForm onCreated={handleCreated} onCancel={() => setCreating(false)} />
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">
          {error}
        </div>
      ) : families.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-6 text-center text-sm text-gray-500">
          У вас ще немає сімейних груп. Створіть першу, щоб почати.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {families.map((family) => (
            <FamilyCard
              key={family._id}
              family={family}
              onClick={() => router.push(`/family/${family._id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}