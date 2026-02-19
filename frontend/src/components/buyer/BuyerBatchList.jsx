import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Package, Search, Filter, FlaskConical, ShieldCheck,
  ArrowRight, Calendar, MapPin, Eye
} from 'lucide-react';
import api from '../../services/api';
import GlassCard from '../common/GlassCard';
import StatusBadge from '../common/StatusBadge';
import LoadingScreen from '../common/LoadingScreen';
import EmptyState from '../common/EmptyState';
import Input from '../common/Input';

export default function BuyerBatchList() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/buyer/batches');
        setBatches(data.batches);
      } catch {
        setBatches([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingScreen message="Loading batches..." />;

  const filtered = batches.filter(
    (b) =>
      b.batchCode.toLowerCase().includes(search.toLowerCase()) ||
      b.productId?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const statusVariant = (status) => {
    const map = { published: 'success', ready: 'info', draft: 'warning', archived: 'default' };
    return map[status] || 'default';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="section-accent">
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">Batches</h1>
          <p className="text-surface-500 text-sm mt-0.5">Batches you have access to view and audit</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
          <input
            type="text"
            placeholder="Search batches..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10 py-2.5 text-sm"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No batches found"
          description="You don't have access to any batches yet, or no batches match your search."
        />
      ) : (
        <div className="grid gap-4">
          {filtered.map((batch, i) => (
            <Link to={`/buyer/batches/${batch._id}`} key={batch._id}>
              <GlassCard delay={i * 0.05} className="group cursor-pointer">
                <div className="flex items-center gap-4">
                  {/* Product icon */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500/15 to-brand-500/5 border border-brand-500/15 flex items-center justify-center shrink-0">
                    <Package className="w-6 h-6 text-brand-400" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-sm font-semibold text-white truncate">
                        {batch.productId?.name || 'Product'}
                      </h3>
                      <StatusBadge variant={statusVariant(batch.status)} label={batch.status} />
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-surface-500">
                      <span className="font-mono">{batch.batchCode}</span>
                      {batch.packDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(batch.packDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                        </span>
                      )}
                      {batch.originTags?.region && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {batch.originTags.region}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Arrow */}
                  <ArrowRight className="w-5 h-5 text-surface-600 group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all" />
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
