import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Clock, User, FileText, ShieldCheck,
  Eye, Download, Send, CheckCircle2, Search,
  Filter, Package, XCircle, ChevronDown, Building2,
  Hash, AlertTriangle, Pencil, Trash2, LogIn
} from 'lucide-react';
import api from '../../services/api';
import GlassCard from '../common/GlassCard';
import LoadingScreen from '../common/LoadingScreen';
import StatusBadge from '../common/StatusBadge';

const actionIcons = {
  viewed:     Eye,
  downloaded: Download,
  published:  Send,
  approved:   CheckCircle2,
  created:    FileText,
  updated:    Pencil,
  deleted:    Trash2,
  login:      LogIn,
  revoked:    ShieldCheck,
  rejected:   XCircle,
};

const actionVariant = {
  viewed:     'default',
  downloaded: 'info',
  published:  'success',
  approved:   'success',
  created:    'info',
  updated:    'warning',
  revoked:    'danger',
  rejected:   'danger',
  deleted:    'danger',
  login:      'default',
};

const entityIcons = {
  batch:         Package,
  document:      FileText,
  access_grant:  ShieldCheck,
  user:          User,
  batch_version: Send,
};

const ENTITY_TYPES = ['', 'batch', 'document', 'access_grant', 'batch_version', 'user'];
const ACTIONS      = ['', 'created', 'approved', 'published', 'viewed', 'downloaded', 'revoked', 'updated', 'rejected'];

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = {};
        if (entityFilter) params.entityType = entityFilter;
        if (actionFilter) params.action = actionFilter;
        const { data } = await api.get('/admin/audit-logs', { params });
        setLogs(data.logs);
        setTotal(data.total);
      } catch {}
      setLoading(false);
    };
    load();
  }, [entityFilter, actionFilter]);

  if (loading) return <LoadingScreen message="Loading audit logs..." />;

  // Aggregate counts per action type for summary
  const actionCounts = {};
  logs.forEach((l) => {
    actionCounts[l.action] = (actionCounts[l.action] || 0) + 1;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="section-accent">
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">Audit Logs</h1>
          <p className="text-surface-500 text-sm mt-0.5">
            Immutable record of all system actions
            <span className="text-surface-600 ml-2">·</span>
            <span className="text-surface-400 ml-2">{total.toLocaleString()} events</span>
          </p>
        </div>
      </div>

      {/* Action summary pills */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(actionCounts).sort((a, b) => b[1] - a[1]).map(([action, count]) => {
          const AIcon = actionIcons[action] || Activity;
          return (
            <button
              key={action}
              onClick={() => setActionFilter(actionFilter === action ? '' : action)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                actionFilter === action
                  ? 'bg-brand-500/20 border-brand-500/30 text-brand-300'
                  : 'bg-white/[0.03] border-white/[0.06] text-surface-400 hover:text-surface-300 hover:bg-white/[0.05]'
              }`}
            >
              <AIcon className="w-3 h-3" />
              {action}
              <span className="text-[10px] opacity-60">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-1 p-1 glass rounded-xl flex-wrap">
          {ENTITY_TYPES.map((e) => (
            <button
              key={e}
              onClick={() => setEntityFilter(e)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                entityFilter === e
                  ? 'bg-white/[0.08] text-white'
                  : 'text-surface-500 hover:text-surface-300'
              }`}
            >
              {e ? e.replace(/_/g, ' ') : 'All entities'}
            </button>
          ))}
        </div>
      </div>

      {/* Logs */}
      {logs.length === 0 ? (
        <GlassCard className="text-center py-12">
          <Activity className="w-10 h-10 text-surface-600 mx-auto mb-3" />
          <p className="text-surface-400">No audit events match the current filters.</p>
        </GlassCard>
      ) : (
        <div className="space-y-2">
          {logs.map((log, i) => {
            const AIcon = actionIcons[log.action] || Activity;
            const EIcon = entityIcons[log.entityType] || Hash;
            const isExpanded = expanded === log._id;
            const metaKeys = log.metadata ? Object.keys(log.metadata).filter((k) => k !== 'source') : [];

            return (
              <motion.div
                key={log._id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.02, 0.5) }}
              >
                <GlassCard
                  className={`py-3.5 px-5 cursor-pointer transition-all ${isExpanded ? 'ring-1 ring-brand-500/20' : ''}`}
                  onClick={() => setExpanded(isExpanded ? null : log._id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center shrink-0">
                      <AIcon className="w-4 h-4 text-surface-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm text-white font-medium">
                          {log.actorUserId?.name || 'System'}
                        </span>
                        <StatusBadge variant={actionVariant[log.action] || 'default'} label={log.action} />
                        <span className="flex items-center gap-1 text-xs text-surface-500">
                          <EIcon className="w-3 h-3" />
                          {log.entityType?.replace(/_/g, ' ')}
                        </span>
                        {log.actorOrgId?.name && (
                          <span className="flex items-center gap-1 text-[10px] text-surface-600">
                            <Building2 className="w-3 h-3" />
                            {log.actorOrgId.name}
                          </span>
                        )}
                      </div>
                      {/* Metadata summary */}
                      {metaKeys.length > 0 && !isExpanded && (
                        <p className="text-[11px] text-surface-600 mt-0.5 truncate">
                          {metaKeys.map((k) => `${k}: ${log.metadata[k]}`).join(' · ')}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {log.actorUserId?.role && (
                        <span className="hidden sm:inline-flex text-[10px] px-2 py-0.5 rounded-md bg-white/[0.04] text-surface-500 border border-white/[0.06]">
                          {log.actorUserId.role}
                        </span>
                      )}
                      <div className="flex items-center gap-1 text-xs text-surface-600">
                        <Clock className="w-3 h-3" />
                        {new Date(log.createdAt).toLocaleString('en-IN', {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                        })}
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-surface-600 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </div>
                  </div>

                  {/* Expanded metadata */}
                  <AnimatePresence>
                    {isExpanded && metaKeys.length > 0 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 pt-3 border-t border-white/[0.06] grid sm:grid-cols-2 gap-2">
                          {metaKeys.map((k) => (
                            <div key={k} className="flex items-center gap-2 text-xs">
                              <span className="text-surface-600 font-mono">{k}</span>
                              <span className="text-surface-400">{String(log.metadata[k])}</span>
                            </div>
                          ))}
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-surface-600 font-mono">entityId</span>
                            <span className="text-surface-400 font-mono text-[10px]">{log.entityId}</span>
                          </div>
                          {log.actorUserId?.email && (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-surface-600 font-mono">email</span>
                              <span className="text-surface-400">{log.actorUserId.email}</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
