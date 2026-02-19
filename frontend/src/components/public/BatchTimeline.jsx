import { motion } from 'framer-motion';
import { MapPin, Calendar, FileText, ChevronRight } from 'lucide-react';

const stageIcons = {
  sourced: '🌱',
  collected: '📦',
  processed: '⚙️',
  packed: '✅',
};

const stageColors = {
  sourced: 'from-emerald-500 to-emerald-600',
  collected: 'from-sky-500 to-sky-600',
  processed: 'from-violet-500 to-violet-600',
  packed: 'from-amber-500 to-amber-600',
};

const stageShadows = {
  sourced: '0 0 16px rgba(16, 185, 129, 0.25)',
  collected: '0 0 16px rgba(14, 165, 233, 0.25)',
  processed: '0 0 16px rgba(139, 92, 246, 0.25)',
  packed: '0 0 16px rgba(245, 158, 11, 0.25)',
};

export default function BatchTimeline({ timeline }) {
  return (
    <div className="relative pl-8 space-y-0">
      {/* Vertical connector line with gradient */}
      <div
        className="absolute left-[15px] top-4 bottom-4 w-px"
        style={{
          background: 'linear-gradient(180deg, rgba(34, 197, 94, 0.5) 0%, rgba(14, 165, 233, 0.3) 50%, rgba(139, 92, 246, 0.2) 80%, transparent 100%)',
        }}
      />

      {timeline.map((node, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative pb-7 last:pb-0 group"
        >
          {/* Node dot with glow */}
          <div className="absolute -left-8 top-1 flex items-center justify-center">
            <div
              className={`w-[32px] h-[32px] rounded-full bg-gradient-to-br ${stageColors[node.stage] || 'from-surface-600 to-surface-700'} flex items-center justify-center transition-all duration-500 group-hover:scale-110`}
              style={{ boxShadow: stageShadows[node.stage] || 'none' }}
            >
              <span className="text-sm">{stageIcons[node.stage] || '📋'}</span>
            </div>
          </div>

          {/* Content card */}
          <div className="glass-card py-4 px-5 ml-2 group-hover:bg-white/[0.06] group-hover:border-white/[0.12] transition-all duration-500">
            <h4 className="text-sm font-semibold text-white mb-1.5">{node.label}</h4>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-surface-400">
              {node.date && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 text-sky-400/60" />
                  {new Date(node.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
              {node.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-brand-400/60" />
                  {node.location}
                </span>
              )}
              {node.evidenceType && (
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="w-3 h-3 text-violet-400/60" />
                  {node.evidenceType.replace(/_/g, ' ')}
                </span>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
