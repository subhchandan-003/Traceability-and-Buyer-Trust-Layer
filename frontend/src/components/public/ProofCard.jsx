import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FlaskConical, ShieldCheck, Camera, FileText,
  ChevronDown, ExternalLink, Calendar, Building2,
  CheckCircle2, XCircle, Clock
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

const typeConfig = {
  lab: {
    Icon: FlaskConical,
    accent: 'from-emerald-500/20 to-emerald-500/5',
    border: 'border-emerald-500/15',
    iconColor: 'text-emerald-400',
    glowColor: '0 0 20px rgba(16, 185, 129, 0.06)',
  },
  certificate: {
    Icon: ShieldCheck,
    accent: 'from-sky-500/20 to-sky-500/5',
    border: 'border-sky-500/15',
    iconColor: 'text-sky-400',
    glowColor: '0 0 20px rgba(14, 165, 233, 0.06)',
  },
  process: {
    Icon: Camera,
    accent: 'from-violet-500/20 to-violet-500/5',
    border: 'border-violet-500/15',
    iconColor: 'text-violet-400',
    glowColor: '0 0 20px rgba(139, 92, 246, 0.06)',
  },
};

export default function ProofCard({ document: doc, type = 'lab' }) {
  const [expanded, setExpanded] = useState(false);
  const config = typeConfig[type] || typeConfig.lab;
  const { Icon } = config;

  const isValid = doc.validTo ? new Date(doc.validTo) > new Date() : null;

  return (
    <motion.div
      layout
      className={`glass overflow-hidden mb-4 border ${config.border} transition-all duration-500 hover:border-opacity-30`}
      style={{ boxShadow: expanded ? config.glowColor : 'none' }}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 p-5 text-left hover:bg-white/[0.02] transition-all duration-300"
      >
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${config.accent} flex items-center justify-center shrink-0 transition-transform duration-300 ${expanded ? 'scale-110' : ''}`}>
          <Icon className={`w-5 h-5 ${config.iconColor}`} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-white truncate">{doc.title}</h4>
          <div className="flex items-center gap-2 mt-0.5">
            {doc.issuer && (
              <span className="text-xs text-surface-500 flex items-center gap-1">
                <Building2 className="w-3 h-3" /> {doc.issuer}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isValid !== null && (
            <StatusBadge
              variant={isValid ? 'success' : 'danger'}
              label={isValid ? 'Valid' : 'Expired'}
            />
          )}
          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4 text-surface-500" />
          </motion.div>
        </div>
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="px-5 pb-5 space-y-4 border-t border-white/[0.06] pt-4">
              {/* Validity dates */}
              {(doc.validFrom || doc.validTo) && (
                <div className="flex gap-4 text-xs text-surface-400">
                  {doc.validFrom && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      From: {new Date(doc.validFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  )}
                  {doc.validTo && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Until: {new Date(doc.validTo).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  )}
                </div>
              )}

              {/* Lab metrics */}
              {type === 'lab' && doc.labMetrics?.length > 0 && (
                <div className="space-y-2.5">
                  {doc.labMetrics.map((metric, i) => {
                    const statusColor = metric.status === 'pass'
                      ? 'border-emerald-500/15 bg-emerald-500/[0.03]'
                      : metric.status === 'fail'
                        ? 'border-rose-500/15 bg-rose-500/[0.03]'
                        : 'border-amber-500/15 bg-amber-500/[0.03]';
                    return (
                      <div
                        key={i}
                        className={`flex items-center justify-between p-3.5 rounded-xl border ${statusColor} transition-all duration-300 hover:bg-white/[0.04]`}
                      >
                        <span className="text-sm text-surface-300">{metric.name}</span>
                        <div className="flex items-center gap-2.5">
                          <span className="text-sm font-mono text-white font-medium">
                            {metric.value}{metric.unit ? ` ${metric.unit}` : ''}
                          </span>
                          {metric.status === 'pass' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : metric.status === 'fail' ? (
                            <XCircle className="w-4 h-4 text-rose-400" />
                          ) : (
                            <Clock className="w-4 h-4 text-amber-400" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* View PDF link */}
              {doc.fileKey && (
                <a
                  href={`/uploads/${doc.fileKey}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-xs py-2 px-4 w-fit"
                >
                  <FileText className="w-3.5 h-3.5" />
                  View document
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}

              {type === 'certificate' && (
                <p className="text-xs text-surface-600 italic">
                  This is a document copy. For full audit-grade verification, request buyer portal access.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
