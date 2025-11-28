'use client';

import React from 'react';

export const Loader: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => {
  const dimension = size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';
  return (
    <div className="flex items-center justify-center">
      <div
        className={`${dimension} animate-spin rounded-full border-2 border-indigo-500 border-t-transparent`}
      />
    </div>
  );
};