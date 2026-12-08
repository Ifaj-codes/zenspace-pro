'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function CelebrationToast({ message, visible }) {
  if (!visible) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 animate-pop pointer-events-none">
      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-duo-greenDark text-white border border-duo-greenLip shadow-lg">
        <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
        <p className="font-display font-bold text-sm leading-tight">
          {message || 'Saved'}
        </p>
      </div>
    </div>
  );
}
