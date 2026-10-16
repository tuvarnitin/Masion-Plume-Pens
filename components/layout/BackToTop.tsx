'use client';

import { ArrowUp } from 'lucide-react';
import { scroll } from '@/lib/scroll';

export default function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => scroll.to(0, { duration: 2.2 })}
      className="link-draw mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory"
    >
      Back to the beginning <ArrowUp size={14} strokeWidth={1.5} aria-hidden />
    </button>
  );
}
