import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Pencil, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { formatLogValue, formatShortBarDate, formatTimestamp } from '../lib/time';
import type { DashboardResponse, LogItem } from '../types';
import { DataTypeBadge } from '../components/StatusBadge';
import { LogModal, type LogModalTarget } from '../components/LogModal';

const MONO_SLICE_COLORS = [
  '#FFFFFF',
  '#D4D4D4',
  '#A3A3A3',
  '#737373',
  '#525252',
  '#3A3A3A',
  '#262626',
];

export function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<LogModalTarget | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);
      const res = await api.getDashboard(7);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleEditOpen = (item: LogItem) => {
    setEditTarget({
      mode: 'edit',
      logId: item.logId,
      logTypeId: item.logTypeId,
      description: item.description,
      dataType: item.dataType,
      initialValue: item.value,
      initialTimeIso: item.time,
    });
  };

  const handleEditSave = async (payload: { value: string | null; time: string }) => {
    if (!editTarget?.logId) return;
    await api.updateLog(editTarget.logId, payload);
    await loadDashboard();
  };

  const handleDeleteLog = async (logId: number) => {
    try {
      await api.deleteLog(logId);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete log');
    }
  };

  const barData = (data?.barChart ?? []).map((p) => ({
    ...p,
    label: formatShortBarDate(p.date),
  }));

  const pieData = data?.pieChart ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#222222]">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9E9E9E]">
            Screen 01 · Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
            Dashboard
          </h1>
        </div>
        <span className="text-xs font-mono text-[#9E9E9E]">LAST 7 DAYS</span>
      </div>

      {error && (
        <div className="border border-[#FF1F2D] bg-[#FF1F2D]/10 text-[#FF1F2D] px-4 py-3 text-xs font-mono">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((k) => (
            <div key={k} className="h-24 bg-[#111111] border border-[#222222]" />
          ))}
        </div>
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#111111] border border-[#222222] p-5">
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9E9E9E]">
                Completion Rate
              </p>
              <p className="text-3xl font-mono font-bold text-white mt-2">
                {data?.summary.completionRate ?? 0}%
              </p>
            </div>
            <div className="bg-[#111111] border border-[#222222] p-5">
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9E9E9E]">
                Logged Today
              </p>
              <p className="text-3xl font-mono font-bold text-white mt-2">
                {data?.summary.loggedToday ?? 0}
              </p>
            </div>
            <div className="bg-[#111111] border border-[#FF1F2D]/60 p-5">
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#FF1F2D]">
                Not Done Today
              </p>
              <p className="text-3xl font-mono font-bold text-[#FF1F2D] mt-2">
                {data?.summary.notDoneToday ?? 0}
              </p>
            </div>
            <div className="bg-[#111111] border border-[#222222] p-5">
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9E9E9E]">
                Total Logs (7D)
              </p>
              <p className="text-3xl font-mono font-bold text-white mt-2">
                {data?.summary.totalLogsInRange ?? 0}
              </p>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid lg:grid-cols-12 gap-4">
            {/* Bar Chart */}
            <div className="lg:col-span-7 bg-[#111111] border border-[#222222] p-5 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">7-Day Activity</h2>
                  <p className="text-[11px] font-mono text-[#9E9E9E]">
                    Logged vs. Not Done
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-mono">
                  <span className="flex items-center gap-1.5 text-white">
                    <span className="w-2.5 h-2.5 bg-white inline-block" /> LOGGED
                  </span>
                  <span className="flex items-center gap-1.5 text-[#FF1F2D]">
                    <span className="w-2.5 h-2.5 bg-[#FF1F2D] inline-block" /> NOT DONE
                  </span>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#222222" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#9E9E9E', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      axisLine={{ stroke: '#222222' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#9E9E9E', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      axisLine={{ stroke: '#222222' }}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: '#1A1A1A' }}
                      contentStyle={{
                        backgroundColor: '#000000',
                        border: '1px solid #333333',
                        borderRadius: 0,
                        fontFamily: 'JetBrains Mono',
                        fontSize: 12,
                        color: '#FFFFFF',
                      }}
                    />
                    <Bar dataKey="doneCount" name="Logged" fill="#FFFFFF" radius={0} />
                    <Bar dataKey="notDoneCount" name="Not Done" fill="#FF1F2D" radius={0} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pie Chart */}
            <div className="lg:col-span-5 bg-[#111111] border border-[#222222] p-5 flex flex-col">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-white">Category Breakdown</h2>
                <p className="text-[11px] font-mono text-[#9E9E9E]">
                  Logged share + unlogged gaps
                </p>
              </div>

              {pieData.length === 0 ? (
                <div className="flex-1 h-64 flex items-center justify-center text-xs font-mono text-[#9E9E9E]">
                  No data yet. Log an item in Planner.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={84}
                        stroke="#000000"
                        strokeWidth={2}
                      >
                        {pieData.map((entry, idx) => (
                          <Cell
                            key={`${entry.name}-${idx}`}
                            fill={
                              entry.unlogged
                                ? '#FF1F2D'
                                : MONO_SLICE_COLORS[idx % MONO_SLICE_COLORS.length]
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#000000',
                          border: '1px solid #333333',
                          borderRadius: 0,
                          fontFamily: 'JetBrains Mono',
                          fontSize: 12,
                          color: '#FFFFFF',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Compact legend */}
              {pieData.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#222222] flex flex-wrap gap-x-4 gap-y-1.5">
                  {pieData.map((entry, idx) => (
                    <span
                      key={`${entry.name}-legend`}
                      className={`inline-flex items-center gap-1.5 text-[11px] font-mono ${
                        entry.unlogged ? 'text-[#FF1F2D]' : 'text-[#9E9E9E]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 inline-block shrink-0"
                        style={{
                          backgroundColor: entry.unlogged
                            ? '#FF1F2D'
                            : MONO_SLICE_COLORS[idx % MONO_SLICE_COLORS.length],
                        }}
                      />
                      {entry.name} ({entry.value})
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Log Items List */}
          <div className="bg-[#111111] border border-[#222222]">
            <div className="px-5 py-4 border-b border-[#222222] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Recent Log Items</h2>
                <p className="text-[11px] font-mono text-[#9E9E9E]">
                  Chronological history · Edit value or timestamp inline
                </p>
              </div>
              <span className="text-[11px] font-mono text-[#9E9E9E]">
                {data?.recentLogs.length ?? 0} ENTRIES
              </span>
            </div>

            {!data || data.recentLogs.length === 0 ? (
              <div className="px-5 py-12 text-center text-xs font-mono text-[#9E9E9E]">
                No log entries yet. Open the Planner to record your first item.
              </div>
            ) : (
              <div className="divide-y divide-[#222222]">
                {data.recentLogs.map((item) => {
                  const formatted = formatLogValue(item.value, item.dataType);
                  return (
                    <div
                      key={item.logId}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#161616] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-2 h-2 bg-white shrink-0" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-white">
                              {item.description}
                            </span>
                            <DataTypeBadge dataType={item.dataType} />
                          </div>
                          {formatted && (
                            <p className="text-xs text-[#9E9E9E] mt-0.5 truncate">{formatted}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                        <span className="text-xs font-mono text-[#9E9E9E]">
                          {formatTimestamp(item.time)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleEditOpen(item)}
                          className="p-1.5 border border-[#222222] text-[#9E9E9E] hover:text-white hover:border-white transition-colors cursor-pointer"
                          title="Edit log"
                          aria-label={`Edit ${item.description}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLog(item.logId)}
                          className="p-1.5 border border-[#222222] text-[#9E9E9E] hover:text-[#FF1F2D] hover:border-[#FF1F2D] transition-colors cursor-pointer"
                          title="Delete log"
                          aria-label={`Delete ${item.description}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      <LogModal
        target={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={handleEditSave}
      />
    </div>
  );
}
