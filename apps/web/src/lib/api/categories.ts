import { apiClient } from './client';

export interface Category {
  _id: string;
  name: string;
  icon?: string;
  color?: string;
  type?: 'income' | 'expense';
  userId?: string;
  familyId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await apiClient.get('/categories');
  return res.data;
}

export async function createCategory(payload: {
  name: string;
  icon?: string;
  color?: string;
  type?: 'income' | 'expense';
}): Promise<Category> {
  const res = await apiClient.post('/categories', payload);
  return res.data;
}

export async function updateCategory(
  id: string,
  payload: Partial<{
    name: string;
    icon?: string;
    color?: string;
    type?: 'income' | 'expense';
  }>,
): Promise<Category> {
  const res = await apiClient.patch(`/categories/${id}`, payload);
  return res.data;
}

export async function deleteCategory(id: string): Promise<void> {
  await apiClient.delete(`/categories/${id}`);
}