import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus, Search, Package, Calendar, MapPin, Filter,
  ArrowRight, Eye, Pencil, BarChart3, QrCode
} from 'lucide-react';
import api from '../../services/api';
import GlassCard from '../common/GlassCard';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import LoadingScreen from '../common/LoadingScreen';
import EmptyState from '../common/EmptyState';
import Modal from '../common/Modal';
import Input from '../common/Input';

export default function AdminBatchList() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [products, setProducts] = useState([]);

  // Create form
  const [form, setForm] = useState({
    batchCode: '',
    productId: '',
    region: '',
    cluster: '',
    hub: '',
    packDate: '',
    quantity: '',
    unit: 'kg',
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [batchRes, productRes] = await Promise.all([
          api.get('/admin/batches'),
          api.get('/admin/products'),
        ]);
        setBatches(batchRes.data.batches);
        setProducts(productRes.data.products);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post('/admin/batches', {
        batchCode: form.batchCode,
        productId: form.productId,
        originTags: { region: form.region, cluster: form.cluster, hub: form.hub },
        packDate: form.packDate,
        quantity: Number(form.quantity),
        unit: form.unit,
      });
      setBatches((prev) => [data.batch, ...prev]);
      setShowCreate(false);
      setForm({ batchCode: '', productId: '', region: '', cluster: '', hub: '', packDate: '', quantity: '', unit: 'kg' });
    } catch {}
    setCreating(false);
  };

  if (loading) return <LoadingScreen message="Loading batches..." />;

  const filtered = batches.filter((b) => {
    const matchSearch =
      b.batchCode.toLowerCase().includes(search.toLowerCase()) ||
      b.productId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.originTags?.region?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter ? b.status === statusFilter : true;
    return matchSearch && matchStatus;
  });

  const statusVariant = (s) => ({ published: 'success', ready: 'info', draft: 'warning', archived: 'default' }[s] || 'default');
  const statuses = ['', 'draft', 'ready', 'published', 'archived'];

  // Status counts for header summary
  const statusCounts = batches.reduce((acc, b) => { acc[b.status] = (acc[b.status] || 0) + 1; return acc; }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="section-accent">
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">Batch Management</h1>
          <p className="text-surface-500 text-sm mt-0.5">{batches.length} total batches</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4" /> New Batch
        </Button>
      </div>

      {/* Status overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[{s:'published',c:'text-emerald-400',bg:'from-emerald-500/10'},{s:'ready',c:'text-sky-400',bg:'from-sky-500/10'},{s:'draft',c:'text-amber-400',bg:'from-amber-500/10'},{s:'archived',c:'text-surface-400',bg:'from-surface-500/10'}].map(({s,c,bg})=>(
          <button
            key={s}
            onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
            className={`glass rounded-xl px-4 py-3 text-left transition-all border ${
              statusFilter === s ? 'border-brand-500/30 bg-brand-500/5' : 'border-white/[0.06] hover:border-white/[0.1]'
            }`}
          >
            <p className={`text-2xl font-display font-bold ${c}`}>{statusCounts[s] || 0}</p>
            <p className="text-xs text-surface-500 capitalize">{s}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
          <input
            type="text"
            placeholder="Search by batch code or product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10 py-2.5 text-sm"
          />
        </div>
        <div className="flex gap-1 p-1 glass rounded-xl">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                statusFilter === s
                  ? 'bg-white/[0.08] text-white'
                  : 'text-surface-500 hover:text-surface-300'
              }`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Batch list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No batches yet"
          description="Create your first batch to get started with publishing."
          action="Create batch"
          onAction={() => setShowCreate(true)}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((batch, i) => (
            <Link to={`/admin/batches/${batch._id}`} key={batch._id}>
              <GlassCard delay={i * 0.03} className="group cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-500/15 to-sky-500/10 border border-brand-500/10 flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5 text-brand-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-sm font-semibold text-white truncate">
                        {batch.productId?.name || 'Product'}
                      </h3>
                      <StatusBadge variant={statusVariant(batch.status)} label={batch.status} />
                    </div>
                    <div className="flex flex-wrap gap-x-3 text-xs text-surface-500">
                      <span className="font-mono">{batch.batchCode}</span>
                      {batch.originTags?.region && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {batch.originTags.region}{batch.originTags.cluster ? `, ${batch.originTags.cluster}` : ''}
                        </span>
                      )}
                      {batch.packDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(batch.packDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      )}
                      <span>{batch.quantity?.toLocaleString()} {batch.unit}</span>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-surface-600 group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all" />
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create New Batch" maxWidth="max-w-xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Batch Code"
              placeholder="NSC-TRM-2026-003"
              value={form.batchCode}
              onChange={(e) => setForm({ ...form, batchCode: e.target.value })}
              required
            />
            <div>
              <label className="input-label">Product</label>
              <select
                className="input"
                value={form.productId}
                onChange={(e) => setForm({ ...form, productId: e.target.value })}
                required
              >
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <Input label="Region" placeholder="Nilgiri" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
            <Input label="Cluster" placeholder="Kotagiri" value={form.cluster} onChange={(e) => setForm({ ...form, cluster: e.target.value })} />
            <Input label="Hub" placeholder="Hub-A3" value={form.hub} onChange={(e) => setForm({ ...form, hub: e.target.value })} />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <Input label="Pack Date" type="date" value={form.packDate} onChange={(e) => setForm({ ...form, packDate: e.target.value })} />
            <Input label="Quantity" type="number" placeholder="2500" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            <div>
              <label className="input-label">Unit</label>
              <select className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                <option value="kg">kg</option>
                <option value="tons">tons</option>
                <option value="units">units</option>
                <option value="litres">litres</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" loading={creating}>Create Batch</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
