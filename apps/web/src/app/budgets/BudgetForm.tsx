'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';

type Category = {
  _id: string;
  name: string;
  icon?: string;
  color?: string;
  type?: string;
};

type BudgetFormData = {
  name: string;
  categoryId: string;
  amount: number;
  period: string;
  currency: string;
  description?: string;
  alertEnabled: boolean;
  alertThreshold: number;
};

type BudgetFormProps = {
  onSubmit: (data: BudgetFormData) => void | Promise<void>;
  onCancel: () => void;
  initialData?: {
    _id: string;
    name: string;
    categoryId: Category;
    amount: number;
    period: string;
    currency: string;
    description?: string;
    alertEnabled: boolean;
    alertThreshold: number;
  } | null;
  categories: Category[];
};

export default function BudgetForm({ onSubmit, onCancel, initialData, categories }: BudgetFormProps) {
  const currentPeriod = new Date().toISOString().slice(0, 7); // YYYY-MM

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    categoryId: initialData?.categoryId?._id || '',
    amount: initialData?.amount?.toString() || '',
    period: initialData?.period || currentPeriod,
    currency: initialData?.currency || 'USD',
    description: initialData?.description || '',
    alertEnabled: initialData?.alertEnabled ?? true,
    alertThreshold: initialData?.alertThreshold?.toString() || '80',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: formData.name,
      categoryId: formData.categoryId,
      amount: parseFloat(formData.amount),
      period: formData.period,
      currency: formData.currency,
      description: formData.description,
      alertEnabled: formData.alertEnabled,
      alertThreshold: parseFloat(formData.alertThreshold),
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {initialData ? 'Edit Budget' : 'Create Budget'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Budget Name */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Budget Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              placeholder="e.g., Monthly Groceries"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Budget Amount <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              placeholder="0.00"
            />
          </div>

          {/* Currency */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Currency</label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="USD">USD - US Dollar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="UAH">UAH - Ukrainian Hryvnia</option>
            </select>
          </div>

          {/* Period */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Period <span className="text-red-500">*</span>
            </label>
            <input
              type="month"
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Description (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Add notes about this budget..."
            />
          </div>

          {/* Alert Settings */}
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="alertEnabled"
                checked={formData.alertEnabled}
                onChange={(e) => setFormData({ ...formData, alertEnabled: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <label htmlFor="alertEnabled" className="text-sm font-medium text-gray-700">
                Enable budget alerts
              </label>
            </div>

            {formData.alertEnabled && (
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">
                  Alert Threshold (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.alertThreshold}
                  onChange={(e) => setFormData({ ...formData, alertThreshold: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  You'll be notified when spending reaches this percentage
                </p>
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-700 font-medium transition-colors"
            >
              {initialData ? 'Update Budget' : 'Create Budget'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-200 text-gray-800 rounded-lg px-4 py-2 hover:bg-gray-300 font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}