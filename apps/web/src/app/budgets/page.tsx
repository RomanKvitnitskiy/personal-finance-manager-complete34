'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import BudgetCard from './BudgetCard';
import BudgetForm from './BudgetForm';
import api from '@/lib/api';
import { Plus } from 'lucide-react';

type Category = {
  _id: string;
  name: string;
  icon?: string;
  color?: string;
  type?: string;
};

type Budget = {
  _id: string;
  name: string;
  categoryId: Category;
  amount: number;
  spent: number;
  remaining: number;
  period: string;
  currency: string;
  description?: string;
  alertEnabled: boolean;
  alertThreshold: number;
};

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [budgetsRes, categoriesRes] = await Promise.all([
        api.get('/budgets/current'),
        api.get('/categories'),
      ]);
      setBudgets(budgetsRes.data);
      setCategories(categoriesRes.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data: any) => {
    try {
      await api.post('/budgets', data);
      setShowForm(false);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create budget');
    }
  };

  const handleUpdate = async (id: string) => {
    const budget = budgets.find((b) => b._id === id);
    if (budget) {
      setEditingBudget(budget);
      setShowForm(true);
    }
  };

  const handleEdit = async (data: any) => {
    if (!editingBudget) return;
    try {
      await api.patch(`/budgets/${editingBudget._id}`, data);
      setShowForm(false);
      setEditingBudget(null);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update budget');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this budget?')) return;
    try {
      await api.delete(`/budgets/${id}`);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete budget');
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingBudget(null);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Budgets</h1>
            <p className="text-gray-600 mt-1">Manage your spending limits</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Budget
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {budgets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {budgets.map((budget) => (
              <BudgetCard
                key={budget._id}
                budget={budget}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow text-center py-12">
            <div className="text-6xl mb-4">💰</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No budgets yet</h3>
            <p className="text-gray-600 mb-6">
              Create your first budget to start tracking your spending
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Budget
            </button>
          </div>
        )}
      </div>

      {showForm && (
        <BudgetForm
          onSubmit={editingBudget ? handleEdit : handleCreate}
          onCancel={handleCloseForm}
          initialData={editingBudget}
          categories={categories}
        />
      )}
    </DashboardLayout>
  );
}