import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import {
  formatDateLabel,
  formatLogValue,
  formatTimeOnly,
  getTodayDateString,
  shiftDateString,
} from '../lib/time';
import type { DataType, LogType, PlannerItem } from '../types';
import { DoneBadge, NotDoneBadge } from '../components/StatusBadge';
import { LogModal, type LogModalTarget } from '../components/LogModal';

const DATA_TYPES: DataType[] = ['BOOLEAN', 'TEXT', 'NUMBER', 'DURATION', 'TIME'];

export function PlannerPage() {
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [items, setItems] = useState<PlannerItem[]>([]);
  const [allTypes, setAllTypes] = useState<LogType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalTarget, setModalTarget] = useState<LogModalTarget | null>(null);

  // Add Item / Custom Type panel state
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [newDesc, setNewDesc] = useState('');
  const [newDataType, setNewDataType] = useState<DataType>('TEXT');
  const [newIsDefault, setNewIsDefault] = useState(false);
  const [addingCustom, setAddingCustom] = useState(false);

  const loadData = useCallback(async (date: string) => {
    try {
      setError(null);
      const [planRes, typesRes] = await Promise.all([api.getPlanner(date), api.listLogTypes()]);
      setItems(planRes);
      setAllTypes(typesRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load planner');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    loadData(selectedDate);
  }, [selectedDate, loadData]);

  const handleOpenLog = (item: PlannerItem) => {
    if (item.status === 'DONE' && item.logItem) {
      setModalTarget({
        mode: 'edit',
        logTypeId: item.logTypeId,
        logId: item.logItem.logId,
        description: item.description,
        dataType: item.dataType,
        initialValue: item.logItem.value,
        initialTimeIso: item.logItem.time,
      });
    } else {
      setModalTarget({
        mode: 'create',
        logTypeId: item.logTypeId,
        description: item.description,
        dataType: item.dataType,
      });
    }
  };

  const handleSaveLog = async (payload: { value: string | null; time: string }) => {
    if (!modalTarget) return;
    if (modalTarget.mode === 'edit' && modalTarget.logId) {
      await api.updateLog(modalTarget.logId, payload);
    } else {
      await api.createLog({
        logTypeId: modalTarget.logTypeId,
        value: payload.value,
        time: payload.time,
      });
    }
    await loadData(selectedDate);
  };

  const handleInlineTypeChange = async (logTypeId: number, dataType: DataType) => {
    try {
      await api.updateLogType(logTypeId, { dataType });
      await loadData(selectedDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update data type');
    }
  };

  const handleRemoveFromDay = async (planId: number) => {
    try {
      await api.removeFromPlanner(planId);
      await loadData(selectedDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove item from day');
    }
  };

  const handleDeleteLogFromRow = async (logId: number) => {
    try {
      await api.deleteLog(logId);
      await loadData(selectedDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete log entry');
    }
  };

  const handleAddExistingType = async (logTypeId: number) => {
    try {
      await api.addToPlanner({ logTypeId, planDate: selectedDate });
      await loadData(selectedDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add item to plan');
    }
  };

  const handleCreateCustomType = async (e: FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim()) return;
    setAddingCustom(true);
    setError(null);
    try {
      const created = await api.createLogType({
        description: newDesc.trim(),
        dataType: newDataType,
        isDefault: newIsDefault,
      });
      await api.addToPlanner({ logTypeId: created.logTypeId, planDate: selectedDate });
      setNewDesc('');
      setNewDataType('TEXT');
      setNewIsDefault(false);
      await loadData(selectedDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create custom log type');
    } finally {
      setAddingCustom(false);
    }
  };

  const plannedTypeIds = new Set(items.map((i) => i.logTypeId));
  const unscheduledTypes = allTypes.filter((t) => !plannedTypeIds.has(t.logTypeId));
  const doneCount = items.filter((i) => i.status === 'DONE').length;
  const notDoneCount = items.length - doneCount;

  return (
    <div className="space-y-6">
      {/* Header & Date Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#222222]">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9E9E9E]">
            Screen 02 · Daily Schedule
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
            Planner
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center border border-[#222222] bg-[#111111]">
            <button
              type="button"
              onClick={() => setSelectedDate(shiftDateString(selectedDate, -1))}
              className="p-2.5 text-[#9E9E9E] hover:text-white hover:bg-[#1a1a1a] cursor-pointer"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(getTodayDateString())}
              className="px-3 py-2 text-xs font-mono uppercase tracking-wider text-white border-x border-[#222222] hover:bg-[#1a1a1a] cursor-pointer"
            >
              {formatDateLabel(selectedDate)}
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(shiftDateString(selectedDate, 1))}
              className="p-2.5 text-[#9E9E9E] hover:text-white hover:bg-[#1a1a1a] cursor-pointer"
              aria-label="Next day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            className="bg-[#111111] border border-[#222222] focus:border-white px-3 py-2 text-xs font-mono text-white outline-none"
          />

          <button
            type="button"
            onClick={() => setShowAddPanel((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FF1F2D] hover:bg-[#e01522] text-white text-xs font-mono font-semibold uppercase tracking-wider cursor-pointer transition-colors"
          >
            {showAddPanel ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            Add Item
          </button>
        </div>
      </div>

      {/* Status strip */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
        <span className="text-[#9E9E9E]">
          PLANNED: <strong className="text-white">{items.length}</strong>
        </span>
        <span className="text-[#9E9E9E]">
          DONE: <strong className="text-white">{doneCount}</strong>
        </span>
        <span className="text-[#FF1F2D]">
          NOT DONE: <strong>{notDoneCount}</strong>
        </span>
      </div>

      {error && (
        <div className="border border-[#FF1F2D] bg-[#FF1F2D]/10 text-[#FF1F2D] px-4 py-3 text-xs font-mono">
          {error}
        </div>
      )}

      {/* Add Item / Custom Type Panel */}
      {showAddPanel && (
        <div className="bg-[#111111] border border-[#222222] p-5 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-white">Add Item / Custom Log Type</h2>
            <p className="text-[11px] font-mono text-[#9E9E9E] mt-0.5">
              Create a new custom item with any data type and schedule it for {selectedDate}.
            </p>
          </div>

          <form
            onSubmit={handleCreateCustomType}
            className="grid sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-5">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-[#9E9E9E] mb-1.5">
                Description
              </label>
              <input
                type="text"
                required
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="e.g. Reading, Water Intake, Meditation"
                className="w-full bg-black border border-[#222222] focus:border-white px-3 py-2 text-sm text-white outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-[#9E9E9E] mb-1.5">
                Data Type
              </label>
              <select
                value={newDataType}
                onChange={(e) => setNewDataType(e.target.value as DataType)}
                className="w-full bg-black border border-[#222222] focus:border-white px-3 py-2 text-xs font-mono text-white outline-none"
              >
                {DATA_TYPES.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 flex items-center h-9">
              <label className="inline-flex items-center gap-2 text-xs font-mono text-[#9E9E9E] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={newIsDefault}
                  onChange={(e) => setNewIsDefault(e.target.checked)}
                  className="accent-[#FF1F2D] w-3.5 h-3.5"
                />
                Daily default
              </label>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={addingCustom}
                className="w-full py-2 px-3 bg-white text-black hover:bg-[#e5e5e5] text-xs font-mono font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {addingCustom ? 'Adding...' : 'Create & Add'}
              </button>
            </div>
          </form>

          {unscheduledTypes.length > 0 && (
            <div className="pt-4 border-t border-[#222222]">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#9E9E9E] mb-2.5">
                Add Existing Unscheduled Type
              </p>
              <div className="flex flex-wrap gap-2">
                {unscheduledTypes.map((lt) => (
                  <button
                    key={lt.logTypeId}
                    type="button"
                    onClick={() => handleAddExistingType(lt.logTypeId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black border border-[#222222] hover:border-white text-xs text-white cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3 text-[#FF1F2D]" />
                    <span>{lt.description}</span>
                    <span className="text-[10px] font-mono text-[#9E9E9E]">({lt.dataType})</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Planner List */}
      <div className="bg-[#111111] border border-[#222222]">
        <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-3 border-b border-[#222222] text-[10px] font-mono uppercase tracking-[0.18em] text-[#9E9E9E]">
          <div className="col-span-4">Item</div>
          <div className="col-span-2">Data Type</div>
          <div className="col-span-3">Status & Log</div>
          <div className="col-span-3 text-right">Actions</div>
        </div>

        {loading ? (
          <div className="divide-y divide-[#222222]">
            {[1, 2, 3, 4].map((k) => (
              <div key={k} className="h-16 px-5 bg-[#111111]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="px-5 py-12 text-center text-xs font-mono text-[#9E9E9E]">
            No items planned for {selectedDate}. Click &ldquo;Add Item&rdquo; above to add one.
          </div>
        ) : (
          <div className="divide-y divide-[#222222]">
            {items.map((item) => {
              const isDone = item.status === 'DONE' && item.logItem;
              const formattedVal = isDone
                ? formatLogValue(item.logItem!.value, item.dataType)
                : '';

              return (
                <div
                  key={item.planId}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 px-5 py-4 items-start sm:items-center hover:bg-[#161616] transition-colors"
                >
                  {/* Item description */}
                  <div className="sm:col-span-4 flex items-center gap-3 min-w-0">
                    <span
                      className={`w-2 h-2 shrink-0 ${
                        isDone ? 'bg-white' : 'bg-[#FF1F2D]'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {item.description}
                      </p>
                      {item.isDefault && (
                        <p className="text-[10px] font-mono text-[#666666] uppercase tracking-wider">
                          Default
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Inline Data Type Dropdown */}
                  <div className="sm:col-span-2">
                    <select
                      aria-label={`Data type for ${item.description}`}
                      value={item.dataType}
                      onChange={(e) =>
                        handleInlineTypeChange(item.logTypeId, e.target.value as DataType)
                      }
                      className="bg-black border border-[#222222] hover:border-white focus:border-white px-2 py-1 text-[11px] font-mono uppercase text-[#9E9E9E] focus:text-white outline-none cursor-pointer"
                    >
                      {DATA_TYPES.map((dt) => (
                        <option key={dt} value={dt}>
                          {dt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Status + Logged details */}
                  <div className="sm:col-span-3 flex flex-wrap items-center gap-2 min-w-0">
                    {isDone ? (
                      <>
                        <DoneBadge label={formatTimeOnly(item.logItem!.time)} />
                        {formattedVal && (
                          <span className="text-xs font-mono text-[#9E9E9E] truncate max-w-[160px]">
                            {formattedVal}
                          </span>
                        )}
                      </>
                    ) : (
                      <NotDoneBadge />
                    )}
                  </div>

                  {/* Actions */}
                  <div className="sm:col-span-3 flex items-center sm:justify-end gap-2">
                    {isDone ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenLog(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#222222] hover:border-white text-xs font-mono uppercase tracking-wider text-white cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLogFromRow(item.logItem!.logId)}
                          className="p-1.5 border border-[#222222] hover:border-[#FF1F2D] text-[#9E9E9E] hover:text-[#FF1F2D] cursor-pointer"
                          title="Delete log (revert to NOT DONE)"
                          aria-label={`Undo log for ${item.description}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenLog(item)}
                        className="px-4 py-1.5 bg-[#FF1F2D] hover:bg-[#e01522] text-white text-xs font-mono font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        Log
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemoveFromDay(item.planId)}
                      className="p-1.5 border border-[#222222] hover:border-white text-[#9E9E9E] hover:text-white cursor-pointer"
                      title="Remove from day"
                      aria-label={`Remove ${item.description} from ${selectedDate}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <LogModal
        target={modalTarget}
        onClose={() => setModalTarget(null)}
        onSave={handleSaveLog}
      />
    </div>
  );
}
