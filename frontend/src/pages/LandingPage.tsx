import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  Clock,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { DataTypeBadge, NotDoneBadge } from '../components/StatusBadge';
import type { DataType } from '../types';

const MOCK_PLANNER = [
  { name: 'Wakeup', type: 'TIME' as DataType, value: '06:30', time: '06:30', done: true },
  { name: 'Workout', type: 'DURATION' as DataType, value: '45m', time: '07:15', done: true },
  { name: 'Breakfast', type: 'TEXT' as DataType, value: 'Oats & berries', time: '08:20', done: true },
  { name: 'Dinner', type: 'TEXT' as DataType, value: '', time: '', done: false },
];

const MOCK_BARS = [
  { day: 'M', done: 6, miss: 1 },
  { day: 'T', done: 7, miss: 0 },
  { day: 'W', done: 5, miss: 2 },
  { day: 'T', done: 6, miss: 1 },
  { day: 'F', done: 7, miss: 0 },
  { day: 'S', done: 4, miss: 3 },
  { day: 'S', done: 3, miss: 1 },
];

const FEATURES = [
  {
    icon: Clock,
    title: 'Editable Precision Timing',
    desc: 'Every log pre-fills your exact current local time — and stays freely editable whenever you backfill or correct a timestamp.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Assignable Data Types',
    desc: 'Assign BOOLEAN, TEXT, NUMBER, DURATION, or TIME directly on any routine item. Input forms adapt automatically.',
  },
  {
    icon: AlertTriangle,
    title: 'Automatic NOT DONE Flagging',
    desc: 'Daily defaults populate every morning automatically. Anything unlogged stands out in sharp red until confirmed.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Dashboard Analytics',
    desc: 'Monitor 7-day completion trends, category distribution, and unlogged gaps with flat monochrome and red visuals.',
  },
];

const DEFAULT_ANCHORS: { name: string; type: DataType }[] = [
  { name: 'Wakeup', type: 'TIME' },
  { name: 'Workout', type: 'DURATION' },
  { name: 'Breakfast', type: 'TEXT' },
  { name: 'Lunch', type: 'TEXT' },
  { name: 'Snacks', type: 'TEXT' },
  { name: 'Dinner', type: 'TEXT' },
  { name: 'Sleep Time', type: 'TIME' },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Sticky black navbar */}
      <header className="sticky top-0 z-40 h-16 bg-black border-b border-[#222222]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Logo to="/" />
          <nav className="flex items-center gap-5 sm:gap-7">
            <a
              href="#features"
              className="hidden sm:inline text-xs font-mono uppercase tracking-wider text-[#9E9E9E] hover:text-white transition-colors"
            >
              Features
            </a>
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider bg-[#FF1F2D] hover:bg-[#e01522] text-white transition-colors"
              >
                Open App
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-xs font-mono uppercase tracking-wider text-[#9E9E9E] hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider bg-[#FF1F2D] hover:bg-[#e01522] text-white transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-[#222222]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 border border-[#222222] bg-[#111111] px-3 py-1">
              <span className="w-1.5 h-1.5 bg-[#FF1F2D]" />
              <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#9E9E9E]">
                Daily Logging · Zero Clutter
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05] text-white">
              Plan your day.
              <br />
              Flag what&apos;s missed.
            </h1>

            <p className="text-base sm:text-lg text-[#9E9E9E] max-w-lg leading-relaxed">
              A stark, distraction-free daily planner and logger built around 7 core anchors.
              Every unlogged item flashes red until you confirm it with precision timing.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={isAuthenticated ? '/planner' : '/signup'}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#FF1F2D] hover:bg-[#e01522] text-white text-xs font-mono font-semibold uppercase tracking-wider transition-colors"
              >
                {isAuthenticated ? 'Open Planner' : 'Start Free'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 px-6 py-3 border border-white text-white hover:bg-white hover:text-black text-xs font-mono font-semibold uppercase tracking-wider transition-colors"
              >
                {isAuthenticated ? 'View Dashboard' : 'Sign In'}
              </Link>
            </div>
          </div>

          {/* Flat UI Preview Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#111111] border border-[#222222]">
              <div className="px-4 py-3 border-b border-[#222222] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-white">
                    PLANNER PREVIEW
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#9E9E9E]">LIVE MOCK</span>
              </div>

              <div className="divide-y divide-[#222222]">
                {MOCK_PLANNER.map((row) => (
                  <div
                    key={row.name}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {row.done ? (
                        <span className="w-5 h-5 border border-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 text-white stroke-[2.5]" />
                        </span>
                      ) : (
                        <span className="w-5 h-5 border border-[#FF1F2D] bg-[#FF1F2D]/10 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white truncate">
                            {row.name}
                          </span>
                          <DataTypeBadge dataType={row.type} />
                        </div>
                        {row.done && (
                          <p className="text-xs font-mono text-[#9E9E9E] mt-0.5 truncate">
                            {row.value} · {row.time}
                          </p>
                        )}
                      </div>
                    </div>

                    {row.done ? (
                      <span className="text-[11px] font-mono text-white shrink-0">
                        {row.time}
                      </span>
                    ) : (
                      <NotDoneBadge compact />
                    )}
                  </div>
                ))}
              </div>

              {/* Mini white / red bar chart */}
              <div className="p-4 border-t border-[#222222] bg-black">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#9E9E9E]">
                    7-DAY COMPLETION
                  </span>
                  <div className="flex items-center gap-3 text-[10px] font-mono">
                    <span className="flex items-center gap-1 text-white">
                      <span className="w-2 h-2 bg-white inline-block" /> DONE
                    </span>
                    <span className="flex items-center gap-1 text-[#FF1F2D]">
                      <span className="w-2 h-2 bg-[#FF1F2D] inline-block" /> MISSED
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-2 h-20 items-end">
                  {MOCK_BARS.map((bar, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <div className="w-full flex flex-col justify-end gap-[2px] flex-1 max-w-[26px]">
                        {bar.miss > 0 && (
                          <div
                            className="w-full bg-[#FF1F2D]"
                            style={{ height: `${bar.miss * 12}%` }}
                          />
                        )}
                        <div
                          className="w-full bg-white"
                          style={{ height: `${bar.done * 12}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-[#9E9E9E]">{bar.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid (4 flat cards) */}
      <section id="features" className="border-b border-[#222222]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="mb-10">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF1F2D] mb-2">
              Core Mechanics
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Built for honest daily execution.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-[#111111] border border-[#222222] p-5 flex flex-col gap-3"
              >
                <div className="w-9 h-9 border border-[#222222] bg-black flex items-center justify-center">
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-sm font-semibold text-white">{title}</h3>
                <p className="text-xs leading-relaxed text-[#9E9E9E]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Default Routine Strip */}
      <section className="border-b border-[#222222]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9E9E9E] mb-2">
                Seeded On Signup
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                7 built-in daily anchors.
              </h2>
            </div>
            <p className="text-xs font-mono text-[#9E9E9E]">
              Customizable types · Add unlimited extras
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 border border-[#222222] divide-x divide-y lg:divide-y-0 divide-[#222222] bg-[#111111]">
            {DEFAULT_ANCHORS.map((item, idx) => (
              <div key={item.name} className="p-4 flex flex-col justify-between gap-3">
                <span className="text-[10px] font-mono text-[#9E9E9E]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="space-y-1.5">
                  <p className="text-sm font-medium text-white">{item.name}</p>
                  <DataTypeBadge dataType={item.type} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-b border-[#222222]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Start logging with zero noise.
            </h2>
            <p className="text-sm text-[#9E9E9E] mt-2">
              Create your account and get today&apos;s 7 anchors ready in seconds.
            </p>
          </div>
          <Link
            to={isAuthenticated ? '/planner' : '/signup'}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#FF1F2D] hover:bg-[#e01522] text-white text-xs font-mono font-semibold uppercase tracking-wider shrink-0 transition-colors"
          >
            {isAuthenticated ? 'Go To Planner' : 'Get Started Free'}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Minimal footer */}
      <footer className="bg-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo to="/" size="sm" />
          <p className="text-xs font-mono text-[#9E9E9E]">
            70% Black · 20% White · 10% Red — Minimalist Daily Logger
          </p>
        </div>
      </footer>
    </div>
  );
}
