import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3, Eye, TrendingUp, TrendingDown, Package, Calendar,
  ArrowUpRight, ArrowDownRight, Clock, Activity, Zap, Filter
} from 'lucide-react';
import api from '../../services/api';
import GlassCard from '../common/GlassCard';
import LoadingScreen from '../common/LoadingScreen';
import EmptyState from '../common/EmptyState';

const RANGE_OPTIONS = [
  { value: 7, label: '7 days' },
  { value: 14, label: '14 days' },
  { value: 30, label: '30 days' },
];

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(30);
  const [selectedBatch, setSelectedBatch] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = { days: range };
        if (selectedBatch) params.batchId = selectedBatch;
        const { data: res } = await api.get('/admin/analytics', { params });
        setData(res.analytics);
      } catch {}
      setLoading(false);
    };
    load();
  }, [range, selectedBatch]);

  if (loading) return <LoadingScreen message="Loading analytics..." />;
  if (!data) return <EmptyState icon={BarChart3} title="Could not load analytics" />;

  const { summary, daily, batchBreakdown, hourly } = data;
  const maxDailyCount = daily.reduce((max, d) => Math.max(max, d.count), 0);
  const maxBatchCount = batchBreakdown.length > 0 ? batchBreakdown[0].count : 0;
  const maxHourly = hourly.reduce((max, h) => Math.max(max, h.count), 0);

  const wowPositive = summary.wowChange >= 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="section-accent">
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">Analytics</h1>
          <p className="text-surface-500 text-sm mt-0.5">Public scan metrics and engagement data</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Batch filter */}
          {batchBreakdown.length > 0 && (
            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="input py-2 text-xs min-w-[160px]"
            >
              <option value="">All batches</option>
              {batchBreakdown.map((b) => (
                <option key={b.batchId} value={b.batchId}>
                  {b.productName} ({b.batchCode})
                </option>
              ))}
            </select>
          )}
          {/* Range selector */}
          <div className="flex gap-0.5 p-1 glass rounded-xl">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRange(opt.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  range === opt.value
                    ? 'bg-white/[0.08] text-white'
                    : 'text-surface-500 hover:text-surface-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Eye}
          iconColor="text-brand-400"
          accentColor="via-brand-500/40"
          value={summary.totalScans.toLocaleString()}
          label="Total QR Scans"
          delay={0}
        />
        <StatCard
          icon={Package}
          iconColor="text-sky-400"
          accentColor="via-sky-500/40"
          value={summary.uniqueBatches}
          label="Batches Scanned"
          delay={0.05}
        />
        <StatCard
          icon={Zap}
          iconColor="text-amber-400"
          accentColor="via-amber-500/40"
          value={summary.peakDay?.count || 0}
          label={`Peak Day${summary.peakDay ? ` (${summary.peakDay.date})` : ''}`}
          delay={0.1}
        />
        <StatCard
          icon={wowPositive ? TrendingUp : TrendingDown}
          iconColor={wowPositive ? 'text-emerald-400' : 'text-rose-400'}
          accentColor={wowPositive ? 'via-emerald-500/40' : 'via-rose-500/40'}
          value={`${wowPositive ? '+' : ''}${summary.wowChange}%`}
          label="vs Last Week"
          sublabel={`${summary.currentWeek} this week · ${summary.previousWeek} last week`}
          delay={0.15}
        />
      </div>

      {/* Daily Scan Chart */}
      <GlassCard>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-400" />
            Daily Scan Activity
          </h3>
          <span className="text-xs text-surface-600">{daily.length} days</span>
        </div>
        {daily.length === 0 ? (
          <p className="text-sm text-surface-500 text-center py-8">
            No scan data in the selected period.
          </p>
        ) : (
          <>
            {/* Visual bar chart */}
            <div className="flex items-end gap-[3px] h-36 mb-4">
              {daily.map((entry, i) => {
                const pct = maxDailyCount > 0 ? (entry.count / maxDailyCount) * 100 : 0;
                const date = new Date(entry._id.date);
                const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                return (
                  <motion.div
                    key={entry._id.date}
                    className="relative flex-1 group"
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(pct, 2)}%` }}
                    transition={{ duration: 0.6, delay: i * 0.02, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div
                      className={`absolute bottom-0 w-full rounded-t-[3px] h-full transition-colors ${
                        isWeekend
                          ? 'bg-violet-500/30 hover:bg-violet-500/50'
                          : 'bg-brand-500/40 hover:bg-brand-500/60'
                      }`}
                    />
                    {/* Tooltip */}
                    <div className="absolute -top-14 left-1/2 -translate-x-1/2 hidden group-hover:block z-10">
                      <div className="glass px-2.5 py-1.5 rounded-lg text-[10px] whitespace-nowrap border border-white/10 shadow-xl">
                        <p className="text-white font-semibold">{entry.count} scans</p>
                        <p className="text-surface-500">{entry._id.date}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
            {/* X-axis labels */}
            <div className="flex justify-between text-[10px] text-surface-600 px-0.5">
              <span>{daily[0]?._id.date}</span>
              {daily.length > 7 && <span>{daily[Math.floor(daily.length / 2)]?._id.date}</span>}
              <span>{daily[daily.length - 1]?._id.date}</span>
            </div>
          </>
        )}
      </GlassCard>

      {/* Bottom row: Batch breakdown + Hourly heatmap */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Per-batch breakdown */}
        <GlassCard>
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Package className="w-4 h-4 text-sky-400" />
            Top Scanned Batches
          </h3>
          {batchBreakdown.length === 0 ? (
            <p className="text-sm text-surface-500 text-center py-6">No batch scan data</p>
          ) : (
            <div className="space-y-3">
              {batchBreakdown.slice(0, 6).map((b, i) => {
                const pct = maxBatchCount > 0 ? (b.count / maxBatchCount) * 100 : 0;
                const colors = [
                  'from-brand-500/50 to-brand-500/10',
                  'from-sky-500/50 to-sky-500/10',
                  'from-violet-500/50 to-violet-500/10',
                  'from-amber-500/50 to-amber-500/10',
                  'from-emerald-500/50 to-emerald-500/10',
                  'from-rose-500/50 to-rose-500/10',
                ];
                return (
                  <div key={b.batchId}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-medium text-white truncate">{b.productName}</span>
                        <span className="text-[10px] text-surface-600 font-mono">{b.batchCode}</span>
                      </div>
                      <span className="text-xs font-semibold text-white ml-2">{b.count.toLocaleString()}</span>
                    </div>
                    <div className="h-5 bg-white/[0.03] rounded-lg overflow-hidden border border-white/[0.04]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full bg-gradient-to-r ${colors[i % colors.length]} rounded-lg`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </GlassCard>

        {/* Hourly distribution */}
        <GlassCard>
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-violet-400" />
            Scan Time Distribution
          </h3>
          {hourly.length === 0 ? (
            <p className="text-sm text-surface-500 text-center py-6">No hourly data</p>
          ) : (
            <>
              <div className="grid grid-cols-12 gap-1">
                {Array.from({ length: 24 }, (_, h) => {
                  const entry = hourly.find((e) => e._id.hour === h);
                  const count = entry?.count || 0;
                  const intensity = maxHourly > 0 ? count / maxHourly : 0;
                  return (
                    <motion.div
                      key={h}
                      className="group relative aspect-square rounded-md cursor-default"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: h * 0.02 }}
                      style={{
                        backgroundColor: `rgba(59, 130, 246, ${Math.max(intensity * 0.7, 0.05)})`,
                        border: '1px solid rgba(255,255,255,0.04)',
                      }}
                    >
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 hidden group-hover:block z-10">
                        <div className="glass px-2 py-1 rounded text-[10px] whitespace-nowrap border border-white/10">
                          <span className="text-white font-medium">{count}</span>
                          <span className="text-surface-500"> at {h.toString().padStart(2, '0')}:00</span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              <div className="flex justify-between text-[10px] text-surface-600 mt-2 px-0.5">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>23:00</span>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <span className="text-[10px] text-surface-600">Less</span>
                {[0.1, 0.3, 0.5, 0.7].map((v) => (
                  <div
                    key={v}
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: `rgba(59, 130, 246, ${v})`, border: '1px solid rgba(255,255,255,0.04)' }}
                  />
                ))}
                <span className="text-[10px] text-surface-600">More</span>
              </div>
            </>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, iconColor, accentColor, value, label, sublabel, delay = 0 }) {
  return (
    <GlassCard delay={delay} className="text-center py-6 relative overflow-hidden">
      <div className={`absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent ${accentColor} to-transparent`} />
      <Icon className={`w-6 h-6 ${iconColor} mx-auto mb-2`} />
      <p className="text-3xl font-display font-bold text-white">{value}</p>
      <p className="text-xs text-surface-500 mt-1 tracking-wide">{label}</p>
      {sublabel && <p className="text-[10px] text-surface-600 mt-0.5">{sublabel}</p>}
    </GlassCard>
  );
}
