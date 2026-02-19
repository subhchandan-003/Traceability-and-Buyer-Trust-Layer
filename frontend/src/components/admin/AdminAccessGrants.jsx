import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, ShieldCheck, Plus, Clock, XCircle,
  Building2, Package, Calendar, Trash2
} from 'lucide-react';
import api from '../../services/api';
import GlassCard from '../common/GlassCard';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import LoadingScreen from '../common/LoadingScreen';
import EmptyState from '../common/EmptyState';
import Modal from '../common/Modal';
import Input from '../common/Input';

export default function AdminAccessGrants() {
  const [grants, setGrants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    buyerOrgId: '',
    batchId: '',
    rolesAllowed: ['BUYER_QA', 'BUYER_PROCUREMENT'],
    expiresAt: '',
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/admin/access-grants');
        setGrants(data.grants);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post('/admin/access-grants', form);
      setGrants((prev) => [data.grant, ...prev]);
      setShowCreate(false);
    } catch {}
    setCreating(false);
  };

  const handleRevoke = async (grantId) => {
    try {
      await api.post(`/admin/access-grants/${grantId}/revoke`);
      setGrants((prev) =>
        prev.map((g) => (g._id === grantId ? { ...g, revoked: true } : g))
      );
    } catch {}
  };

  if (loading) return <LoadingScreen message="Loading access grants..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="section-accent">
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">Access Grants</h1>
          <p className="text-surface-500 text-sm mt-0.5">Manage buyer access to batch data</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4" /> New Grant
        </Button>
      </div>

      {/* Summary counters */}
      {grants.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Active', count: grants.filter(g => !g.revoked && new Date(g.expiresAt) >= new Date()).length, color: 'text-emerald-400' },
            { label: 'Expired', count: grants.filter(g => !g.revoked && new Date(g.expiresAt) < new Date()).length, color: 'text-amber-400' },
            { label: 'Revoked', count: grants.filter(g => g.revoked).length, color: 'text-rose-400' },
          ].map(({ label, count, color }) => (
            <GlassCard key={label} className="text-center py-5">
              <p className={`text-2xl font-display font-bold ${color}`}>{count}</p>
              <p className="text-xs text-surface-500 mt-0.5">{label}</p>
            </GlassCard>
          ))}
        </div>
      )}

      {grants.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No access grants"
          description="Grant buyers access to batch documents and compliance packs."
          action="Create grant"
          onAction={() => setShowCreate(true)}
        />
      ) : (
        <div className="space-y-3">
          {grants.map((grant, i) => {
            const expired = new Date(grant.expiresAt) < new Date();
            return (
              <GlassCard key={grant._id} delay={i * 0.04}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/15 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-sky-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h4 className="text-sm font-semibold text-white">
                        {grant.buyerOrgId?.name || 'Buyer Org'}
                      </h4>
                      {grant.revoked ? (
                        <StatusBadge variant="danger" label="Revoked" />
                      ) : expired ? (
                        <StatusBadge variant="warning" label="Expired" />
                      ) : (
                        <StatusBadge variant="success" label="Active" />
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-3 text-xs text-surface-500">
                      <span className="flex items-center gap-1">
                        <Package className="w-3 h-3" /> {grant.batchId?.batchCode || 'Batch'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Expires: {new Date(grant.expiresAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span>{grant.rolesAllowed?.join(', ')}</span>
                    </div>
                  </div>
                  {!grant.revoked && !expired && (
                    <Button variant="ghost" className="text-rose-400 hover:text-rose-300" onClick={() => handleRevoke(grant._id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Access Grant">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Buyer Organization ID"
            placeholder="MongoDB ObjectId"
            value={form.buyerOrgId}
            onChange={(e) => setForm({ ...form, buyerOrgId: e.target.value })}
            required
          />
          <Input
            label="Batch ID"
            placeholder="MongoDB ObjectId"
            value={form.batchId}
            onChange={(e) => setForm({ ...form, batchId: e.target.value })}
            required
          />
          <Input
            label="Expires At"
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" loading={creating}>Create Grant</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
