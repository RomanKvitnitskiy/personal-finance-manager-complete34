'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Loader } from '@/components/ui/Loader';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { InvitationCode } from '@/components/InvitationCode';
import api from '@/lib/api';

export default function FamilyDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { token } = useAuthStore();
  const familyId = params?.id as string;

  const [family, setFamily] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFamily = async () => {
    if (!token || !familyId) return;
    try {
      setLoading(true);
      const res = await api.get(`/family/${familyId}`);
      setFamily(res.data);
      setError(null);
    } catch (e: any) {
      setError(e.response?.data?.message || "Не вдалося завантажити дані сім'ї.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFamily();
  }, [token, familyId]);

  const handleRegenerateCode = async () => {
    if (!token || !familyId) return;
    try {
      await api.post(`/family/${familyId}/regenerate-code`);
      fetchFamily();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося оновити код запрошення.');
    }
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
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3 mb-4">
          {error || 'Сімя не знайдена.'}
        </div>
        <Button variant="secondary" onClick={() => router.push('/family')}>
          Повернутися
        </Button>
      </div>
    );
  }

  const totalMembers = family.members?.length || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{family.name}</h1>
          {family.description && (
            <p className="text-sm text-gray-500 mt-1">{family.description}</p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            Валюта сім'ї: <span className="font-medium text-gray-600">{family.currency}</span>
          </p>
          <p className="text-xs text-gray-400">
            Учасників: <span className="font-medium text-gray-600">{totalMembers}</span>
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setInviting(true)}>
            Запросити учасника
          </Button>
          <InvitationCode
            code={family.inviteCode}
            onRegenerate={handleRegenerateCode}
          />
        </div>
      </div>

      {inviting && (
        <InviteMemberPanel familyId={family._id} onClose={() => setInviting(false)} />
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <DashboardCard
          title="Бюджети"
          description="Сімейні бюджети, спільні категорії, контроль витрат."
          href={`/family/${familyId}/budgets`}
        />
        <DashboardCard
          title="Учасники"
          description="Керуйте ролями, запрошеннями та доступами."
          href={`/family/${familyId}/members`}
        />
        <DashboardCard
          title="Аналітика"
          description="Детальна статистика по сім'ї: хто й на що витрачає."
          href={`/family/${familyId}/analytics`}
        />
      </div>
    </div>
  );
}

function DashboardCard({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="block bg-white rounded-lg shadow-sm border border-gray-100 hover:border-indigo-200 hover:shadow-md transition p-4"
    >
      <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
      <p className="mt-1 text-xs text-gray-500">{description}</p>
    </Link>
  );
}

function InviteMemberPanel({
  familyId,
  onClose,
}: {
  familyId: string;
  onClose: () => void;
}) {
  const { token } = useAuthStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !email) return;
    try {
      setSubmitting(true);
      setError(null);
      setMessage(null);
      await api.post(`/family/${familyId}/invite`, { email });
      setMessage('Запрошення успішно надіслано!');
      setEmail('');
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося надіслати запрошення.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-4 border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-900">Запросити учасника</h2>
        <button
          onClick={onClose}
          className="text-xs text-gray-400 hover:text-gray-600"
        >
          Закрити
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Email учасника
          </label>
          <input
            type="email"
            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="family.member@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded px-3 py-2">
            {error}
          </div>
        )}
        {message && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-xs rounded px-3 py-2">
            {message}
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" size="sm" disabled={submitting}>
            {submitting ? 'Надсилаємо...' : 'Надіслати'}
          </Button>
        </div>
      </form>
    </div>
  );
}