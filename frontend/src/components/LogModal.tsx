import { useEffect, useState, type FormEvent } from 'react';
import { X, Clock } from 'lucide-react';
import type { DataType } from '../types';
import {
  dateTimeLocalToOffsetIso,
  getCurrentLocalHHmm,
  isoToDateTimeLocalValue,
  toDateTimeLocalValue,
} from '../lib/time';
import { DataTypeBadge } from './StatusBadge';

export interface LogModalTarget {
  mode: 'create' | 'edit';
  logTypeId: number;
  logId?: number;
  description: string;
  dataType: DataType;
  initialValue?: string | null;
  initialTimeIso?: string;
}

interface LogModalProps {
  target: LogModalTarget | null;
  onClose: () => void;
  onSave: (payload: { value: string | null; time: string }) => Promise<void>;
}

export function LogModal({ target, onClose, onSave }: LogModalProps) {
  const [value, setValue] = useState('');
  const [timeLocal, setTimeLocal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!target) return;
    setError(null);
    if (target.mode === 'edit' && target.initialTimeIso) {
      setTimeLocal(isoToDateTimeLocalValue(target.initialTimeIso));
      setValue(target.initialValue ?? '');
    } else {
      setTimeLocal(toDateTimeLocalValue(new Date()));
      if (target.dataType === 'BOOLEAN') {
        setValue('true');
      } else if (target.dataType === 'TIME') {
        setValue(getCurrentLocalHHmm());
      } else {
        setValue('');
      }
    }
  }, [target]);

  if (!target) return null;

  const handleSetNow = () => {
    const now = new Date();
    setTimeLocal(toDateTimeLocalValue(now));
    if (target.dataType === 'TIME') {
      setValue(getCurrentLocalHHmm());
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const isoTime = dateTimeLocalToOffsetIso(timeLocal);
      const normalized = value.trim() === '' ? null : value.trim();
      await onSave({ value: normalized, time: isoTime });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save log');
    } finally {
      setSubmitting(false);
    }
  };

  const renderValueInput = () => {
    switch (target.dataType) {
      case 'BOOLEAN': {
        const isTrue = value.toLowerCase() === 'true' || value.toLowerCase() === 'yes' || value === '1';
        return (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setValue('true')}
              className={`py-2.5 text-xs font-mono uppercase tracking-wider border cursor-pointer transition-colors ${
                isTrue
                  ? 'bg-white text-black border-white font-semibold'
                  : 'bg-black text-[#9E9E9E] border-[#222222] hover:border-white'
              }`}
            >
              Yes / Completed
            </button>
            <button
              type="button"
              onClick={() => setValue('false')}
              className={`py-2.5 text-xs font-mono uppercase tracking-wider border cursor-pointer transition-colors ${
                !isTrue && value !== ''
                  ? 'bg-[#FF1F2D]/15 text-[#FF1F2D] border-[#FF1F2D] font-semibold'
                  : 'bg-black text-[#9E9E9E] border-[#222222] hover:border-white'
              }`}
            >
              No / Skipped
            </button>
          </div>
        );
      }
      case 'NUMBER':
        return (
          <input
            type="number"
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. 8"
            className="w-full bg-black border border-[#222222] focus:border-white px-3 py-2.5 text-sm font-mono text-white outline-none"
          />
        );
      case 'DURATION':
        return (
          <div className="flex items-center">
            <input
              type="number"
              min="0"
              step="1"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. 45"
              className="flex-1 bg-black border border-[#222222] focus:border-white px-3 py-2.5 text-sm font-mono text-white outline-none"
            />
            <span className="px-3 py-2.5 border border-l-0 border-[#222222] bg-[#0a0a0a] text-xs font-mono text-[#9E9E9E]">
              MIN
            </span>
          </div>
        );
      case 'TIME':
        return (
          <input
            type="time"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full bg-black border border-[#222222] focus:border-white px-3 py-2.5 text-sm font-mono text-white outline-none"
          />
        );
      default:
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Optional note or value..."
            className="w-full bg-black border border-[#222222] focus:border-white px-3 py-2.5 text-sm text-white outline-none"
          />
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-modal-title"
    >
      <div className="w-full max-w-md bg-[#111111] border border-[#222222]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#222222]">
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 id="log-modal-title" className="text-base font-semibold text-white truncate">
              {target.mode === 'edit' ? 'Edit Log' : 'Log Item'} — {target.description}
            </h2>
            <DataTypeBadge dataType={target.dataType} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#9E9E9E] hover:text-white p-1 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {error && (
            <div className="border border-[#FF1F2D] bg-[#FF1F2D]/10 text-[#FF1F2D] px-3 py-2 text-xs font-mono">
              {error}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-mono uppercase tracking-wider text-[#9E9E9E] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Timestamp (Editable)
              </label>
              <button
                type="button"
                onClick={handleSetNow}
                className="text-[10px] font-mono uppercase tracking-wider text-white border border-[#222222] px-2 py-0.5 hover:border-white cursor-pointer"
              >
                Use Now
              </button>
            </div>
            <input
              type="datetime-local"
              required
              value={timeLocal}
              onChange={(e) => setTimeLocal(e.target.value)}
              className="w-full bg-black border border-[#222222] focus:border-white px-3 py-2.5 text-sm font-mono text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9E9E9E] mb-2">
              Value <span className="text-[#666666]">(optional)</span>
            </label>
            {renderValueInput()}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#222222]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#9E9E9E] border border-[#222222] hover:border-white hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-mono font-semibold uppercase tracking-wider bg-[#FF1F2D] hover:bg-[#e01522] text-white cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Saving...' : target.mode === 'edit' ? 'Save Changes' : 'Confirm Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
