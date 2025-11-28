'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

export function InvitationCode({
  code,
  onRegenerate,
}: {
  code: string;
  onRegenerate?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      // ignore
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 rounded-md border border-dashed border-gray-300 px-2 py-1">
        <span className="text-[10px] uppercase tracking-wide text-gray-400">
          Код запрошення
        </span>
        <span className="text-xs font-semibold text-gray-800">{code}</span>
      </div>
      <Button size="xs" variant="secondary" onClick={handleCopy}>
        {copied ? 'Скопійовано' : 'Копіювати'}
      </Button>
      {onRegenerate && (
        <Button size="xs" variant="ghost" onClick={onRegenerate}>
          Оновити
        </Button>
      )}
    </div>
  );
}