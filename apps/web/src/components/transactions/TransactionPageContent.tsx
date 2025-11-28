'use client';

import { useEffect, useState } from 'react';
import { Transaction, fetchTransactions, TransactionType } from '@/lib/api/transactions';
import { TransactionForm } from './TransactionForm';
import { TransactionList } from './TransactionList';
import { useSearchParams, useRouter } from 'next/navigation';

export function TransactionPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<TransactionType | 'all'>(
    (searchParams.get('type') as TransactionType) || 'all',
  );
  const [showForm, setShowForm] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  async function loadTransactions() {
    setLoading(true);
    setError(null);
    try {
      const typeFilter =
        filterType === 'all' ? undefined : (filterType as TransactionType);

      const data = await fetchTransactions({
        type: typeFilter,
        limit: 200,
      });
      setTransactions(data);
    } catch (e: any) {
      setError(
        e?.response?.data?.message || e.message || 'Не удалось загрузить транзакции',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterType]);

  useEffect(() => {
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    if (filterType === 'all') {
      params.delete('type');
    } else {
      params.set('type', filterType);
    }
    router.replace(`?${params.toString()}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterType]);

  function handleCreateClick() {
    setEditingTx(null);
    setShowForm(true);
  }

  function handleEdit(tx: Transaction) {
    setEditingTx(tx);
    setShowForm(true);
  }

  function handleFormSuccess() {
    setShowForm(false);
    setEditingTx(null);
    loadTransactions();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Транзакции
          </h1>
          <p className="text-sm text-gray-500">
            Управляйте своими доходами и расходами. Все изменения моментально
            учитываются в бюджетах и отчетах.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-md border border-gray-300 bg-white shadow-sm">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 text-xs font-medium ${
                filterType === 'all'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-700 hover:bg-gray-50'
              } rounded-l-md`}
            >
              Все
            </button>
            <button
              type="button"
              onClick={() => setFilterType('expense')}
              className={`px-3 py-1.5 text-xs font-medium ${
                filterType === 'expense'
                  ? 'bg-red-100 text-red-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              Расходы
            </button>
            <button
              type="button"
              onClick={() => setFilterType('income')}
              className={`px-3 py-1.5 text-xs font-medium ${
                filterType === 'income'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'text-gray-700 hover:bg-gray-50'
              } rounded-r-md`}
            >
              Доходы
            </button>
          </div>

          <button
            type="button"
            onClick={handleCreateClick}
            className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          >
            Добавить транзакцию
          </button>
        </div>
      </div>

      {/* Content */}
      {loading && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          Загрузка транзакций...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && (
        <TransactionList
          items={transactions}
          onEdit={handleEdit}
          onChanged={loadTransactions}
        />
      )}

      {/* Slide-over / card with form */}
      {showForm && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/30">
          <div className="w-full max-w-lg rounded-lg bg-white p-5 shadow-xl">
            <TransactionForm
              mode={editingTx ? 'edit' : 'create'}
              initialData={editingTx ?? undefined}
              onSuccess={handleFormSuccess}
              onCancel={() => {
                setShowForm(false);
                setEditingTx(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}