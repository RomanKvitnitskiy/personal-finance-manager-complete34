'use client';

import React from 'react';
import { formatCurrency } from '@/lib/utils';
import { Edit2, Trash2, AlertCircle } from 'lucide-react';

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

type BudgetCardProps = {
  budget: Budget;
  onUpdate: (id: string) => void;
  onDelete: (id: string) => void;
};

export default function BudgetCard({ budget, onUpdate, onDelete }: BudgetCardProps) {
  const percentageUsed = budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0;
  const isOverBudget = percentageUsed >= 100;
  const isNearLimit = percentageUsed >= budget.alertThreshold && !isOverBudget;

  const getProgressColor = () => {
    if (isOverBudget) return 'bg-red-500';
    if (isNearLimit) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const categoryName = budget.categoryId?.name || 'Uncategorized';
  const categoryIcon = budget.categoryId?.icon || '📁';
  const categoryColor = budget.categoryId?.color || '#6366f1';

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
            style={{ backgroundColor: categoryColor + '20' }}
          >
            {categoryIcon}
          </div>
          <div>
            <h3 className="font-semibold text-lg text-gray-900">{budget.name}</h3>
            <p className="text-sm text-gray-500">{categoryName}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onUpdate(budget._id)}
            className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
            title="Edit"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(budget._id)}
            className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Alert */}
      {(isOverBudget || isNearLimit) && (
        <div
          className={`flex items-center gap-2 p-2 rounded-lg mb-4 ${
            isOverBudget ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm font-medium">
            {isOverBudget ? 'Budget exceeded!' : 'Approaching budget limit'}
          </span>
        </div>
      )}

      {/* Stats */}
      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Spent</span>
          <span className="font-semibold text-gray-900">
            {formatCurrency(budget.spent, budget.currency)}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Budget</span>
          <span className="font-semibold text-gray-900">
            {formatCurrency(budget.amount, budget.currency)}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Remaining</span>
          <span
            className={`font-semibold ${
              budget.remaining < 0 ? 'text-red-600' : 'text-green-600'
            }`}
          >
            {formatCurrency(budget.remaining, budget.currency)}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600">Progress</span>
          <span className="font-semibold text-gray-900">{percentageUsed.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className={`h-3 rounded-full transition-all duration-300 ${getProgressColor()}`}
            style={{ width: `${Math.min(percentageUsed, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Period */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500">
          Period: {new Date(budget.period + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
      </div>
    </div>
  );
}