'use client';

import React from 'react';

export function FamilyCard({
  family,
  onClick,
}: {
  family: any;
  onClick?: () => void;
}) {
  const totalMembers = family.members?.length || 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left bg-white rounded-lg shadow-sm border border-gray-100 hover:border-indigo-200 hover:shadow-md transition p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">{family.name}</h2>
          {family.description && (
            <p className="mt-1 text-xs text-gray-500 line-clamp-2">{family.description}</p>
          )}
          <p className="mt-2 text-xs text-gray-400">
            Учасників: <span className="font-medium text-gray-600">{totalMembers}</span>
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-600">
          {family.currency || 'USD'}
        </span>
      </div>
    </button>
  );
}