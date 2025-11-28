'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Loader } from '@/components/ui/Loader';
import { BudgetCard } from '@/components/BudgetCard';
import { BudgetForm } from '@/components/BudgetForm';
import { Button } from '@/components/ui/Button';
import api from '@/lib/api';

export default function FamilyBudgetsPage() {
  const params = useParams();
  const { token } = useAuthStore();
  const familyId = params?.id as string;

  const [family, setFamily] = useState<any | null>(null);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const fetchFamilyAndBudgets = async () => {
    if (!token || !familyId) return;
    try {
      setLoading(true);
      const [familyRes, budgetsRes] = await Promise.all([
        api.get(`/family/${familyId}`),
        api.get(`/budgets?familyId=${familyId}`),
      ]);
      setFamily(familyRes.data);
      setBudgets(budgetsRes.data);
      setError(null);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося завантажити сімейні бюджети.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFamilyAndBudgets();
  }, [token, familyId]);

  const handleCreatedOrUpdated = () => {
    setCreating(false);
    fetchFamilyAndBudgets();
  };

  const handleDeleted = () => {
    fetchFamilyAndBudgets();
  };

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
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Сімейні бюджети — {family.name}
          </h1>
          <p className="text-xs text-gray-500">
            Усі учасники бачать ці бюджети та можуть додавати транзакції.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>Новий сімейний бюджет</Button>
      </div>

      {creating && (
        <div className="bg-white shadow rounded-lg p-4 border border-gray-100">
          <BudgetForm
            mode="create"
            defaultValues={{ familyId }}
            onSuccess={handleCreatedOrUpdated}
            onCancel={() => setCreating(false)}
          />
        </div>
      )}

      {budgets.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-6 text-sm text-gray-500">
          Сімейних бюджетів ще немає. Створіть перший, щоб слідкувати за спільними витратами.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget._id}
              budget={budget}
              onUpdated={handleCreatedOrUpdated}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      )}
    </div>
  );
}