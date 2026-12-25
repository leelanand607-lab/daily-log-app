import { Check } from 'lucide-react';
import type { DataType } from '../types';

export function NotDoneBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center font-mono font-semibold uppercase tracking-wider border border-[#FF1F2D] text-[#FF1F2D] bg-[#FF1F2D]/10 ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
      }`}
    >
      NOT DONE
    </span>
  );
}

export function DoneBadge({ label = 'DONE' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 font-mono font-semibold uppercase tracking-wider border border-white/80 text-white bg-white/10 px-2 py-0.5 text-[11px]">
      <Check className="w-3 h-3 stroke-[2.5]" />
      {label}
    </span>
  );
}

export function DataTypeBadge({ dataType }: { dataType: DataType }) {
  return (
    <span className="inline-flex items-center font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 border border-[#222222] text-[#9E9E9E] bg-black">
      {dataType}
    </span>
  );
}
