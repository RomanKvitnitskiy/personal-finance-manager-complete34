import { apiClient } from './client'; // предполагаю, что у вас уже есть общий apiClient с auth

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  _id: string;
  amount: number;
  type: TransactionType;
  date: string;
  description?: string;
  currency: 'USD' | 'EUR' | 'UAH';
  categoryId: {
    _id: string;
    name: string;
    icon?: string;
    color?: string;
    type?: string;
  } | string;
  userId: string;
  familyId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionFilters {
  type?: TransactionType;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  familyId?: string;
  limit?: number;
  skip?: number;
}

export async function fetchTransactions(filters: TransactionFilters = {}): Promise<Transaction[]> {
  const params = new URLSearchParams();

  if (filters.type) params.set('type', filters.type);
  if (filters.categoryId) params.set('categoryId', filters.categoryId);
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate) params.set('endDate', filters.endDate);
  if (filters.familyId) params.set('familyId', filters.familyId);
  if (filters.limit !== undefined) params.set('limit', String(filters.limit));
  if (filters.skip !== undefined) params.set('skip', String(filters.skip));

  const query = params.toString() ? `?${params.toString()}` : '';
  const res = await apiClient.get(`/transactions${query}`);
  return res.data;
}

export async function createTransaction(payload: {
  amount: number;
  type: TransactionType;
  date: string;
  categoryId: string;
  description?: string;
  currency: 'USD' | 'EUR' | 'UAH';
  familyId?: string;
}) {
  const res = await apiClient.post('/transactions', payload);
  return res.data as Transaction;
}

export async function updateTransaction(
  id: string,
  payload: Partial<{
    amount: number;
    type: TransactionType;
    date: string;
    categoryId: string;
    description?: string;
    currency: 'USD' | 'EUR' | 'UAH';
    familyId?: string;
  }>,
) {
  const res = await apiClient.patch(`/transactions/${id}`, payload);
  return res.data as Transaction;
}

export async function deleteTransaction(id: string) {
  await apiClient.delete(`/transactions/${id}`);
}

export async function fetchTransactionsStats(params: { startDate: string; endDate: string }) {
  const search = new URLSearchParams({
    startDate: params.startDate,
    endDate: params.endDate,
  }).toString();

  const res = await apiClient.get(`/transactions/stats?${search}`);
  return res.data as {
    income: number;
    expenses: number;
    balance: number;
    transactionCount: number;
    byCategory: Array<{
      categoryId: string;
      categoryName: string;
      icon: string;
      color: string;
      income: number;
      expenses: number;
      total: number;
      count: number;
    }>;
  };
}