import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FlaskConical, Route, FileText, ShieldCheck, Sparkles,
  ChevronDown, ExternalLink, MessageSquare, ArrowRight,
  MapPin, Calendar, Package, CheckCircle2, Leaf
} from 'lucide-react';
import axios from 'axios';
import GlassCard from '../common/GlassCard';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import LoadingScreen from '../common/LoadingScreen';
import BatchTimeline from './BatchTimeline';
import ProofCard from './ProofCard';
import AIExplainer from './AIExplainer';

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

export default function PublicLandingPage() {
  const { publicToken } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`/api/public/batches/${publicToken}`);
        setData(res.data);
        // Record scan event
        axios.post('/api/public/scan-event', { publicToken }).catch(() => {});
      } catch {
        setError('This batch page could not be found.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [publicToken]);

  if (loading) return <LoadingScreen message="Verifying batch..." />;

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <GlassCard className="max-w-md w-full text-center">
          <ShieldCheck className="w-12 h-12 text-surface-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Page Not Found</h2>
          <p className="text-surface-400 text-sm">{error}</p>
        </GlassCard>
      </div>
    );
  }

  const { batch, version, documents } = data;
  const product = batch.productId;
  const labReports = documents.filter((d) => d.docType === 'lab_report');
  const certificates = documents.filter((d) => d.docType === 'certificate');
  const processProofs = documents.filter((d) => d.docType === 'process_proof' || d.docType === 'image');

  return (
    <div className="min-h-screen relative">
      {/* ── Noise Overlay ── */}
      <div className="noise-overlay" />

      {/* ── Ambient Background with Floating Orbs ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[900px] h-[700px] bg-brand-500/[0.06] rounded-full blur-[150px] animate-orb-float" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[600px] h-[500px] bg-sky-500/[0.04] rounded-full blur-[120px] animate-orb-float-delay" />
        <div className="absolute top-[40%] left-[-10%] w-[400px] h-[400px] bg-violet-500/[0.03] rounded-full blur-[100px] animate-orb-float-slow" />
      </div>

      {/* ── Top Bar ── */}
      <header className="relative z-10 border-b border-white/[0.06] bg-surface-950/40 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-500/20 animate-gentle-pulse">
              <Leaf className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <span className="font-display font-bold text-white text-sm tracking-tight block">TrustLayer</span>
              <span className="text-[10px] text-surface-600">Verified Traceability</span>
            </div>
          </div>
          <StatusBadge variant="success" label="Verified Batch" />
        </div>
        <div className="glow-line" />
      </header>

      <main className="relative z-10 max-w-3xl mx-auto px-4 py-10 space-y-10">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          {/* ── Hero Section ── */}
          <motion.div variants={fadeUp} className="text-center space-y-5 mb-12">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2 chip-success text-xs px-4 py-1.5 mb-3"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Origin & Quality
            </motion.div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold text-gradient-hero leading-tight tracking-tight">
              {product?.name || 'Product'}
            </h1>

            <p className="text-surface-400 text-base sm:text-lg max-w-lg mx-auto leading-relaxed">
              {version.publicSummary?.headline || 'Single-origin batch with verified documentation'}
            </p>

            <div className="flex items-center justify-center gap-3 text-xs text-surface-500">
              <span className="inline-flex items-center gap-1.5 glass px-3 py-1.5 rounded-full border-0">
                <Package className="w-3.5 h-3.5 text-brand-400" />
                <span className="font-mono">{batch.batchCode}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 glass px-3 py-1.5 rounded-full border-0">
                <Calendar className="w-3.5 h-3.5 text-sky-400" />
                <span>{batch.packDate ? new Date(batch.packDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}</span>
              </span>
            </div>
          </motion.div>

          {/* ── Trust Chips ── */}
          <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-3 mb-12">
            {(version.publicSummary?.trustChips || []).filter(c => c.active).map((chip, i) => {
              const icons = { flask: FlaskConical, timeline: Route, file: FileText };
              const Icon = icons[chip.icon] || ShieldCheck;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="glass-card-accent px-5 py-3.5 flex items-center gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-brand-500/15 flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5 text-brand-400" />
                  </div>
                  <span className="text-sm font-medium text-surface-200">{chip.label}</span>
                </motion.div>
              );
            })}
          </motion.div>

          {/* ── Trace Timeline ── */}
          {version.visibilityConfig?.showTimeline && batch.traceTimeline?.length > 0 && (
            <motion.div variants={fadeUp}>
              <SectionHeader icon={Route} title="Trace Timeline" subtitle="From source to your hands" />
              <BatchTimeline timeline={batch.traceTimeline} />
            </motion.div>
          )}

          {/* ── Lab Reports ── */}
          {version.visibilityConfig?.showLabResults && labReports.length > 0 && (
            <motion.div variants={fadeUp}>
              <SectionHeader icon={FlaskConical} title="Lab Test Results" subtitle="Independent testing & analysis" />
              {labReports.map((doc) => (
                <ProofCard key={doc._id} document={doc} type="lab" publicToken={publicToken} />
              ))}
            </motion.div>
          )}

          {/* ── Certificates ── */}
          {version.visibilityConfig?.showCertificates && certificates.length > 0 && (
            <motion.div variants={fadeUp}>
              <SectionHeader icon={ShieldCheck} title="Certifications" subtitle="Active credentials & compliance" />
              <div className="grid sm:grid-cols-2 gap-4">
                {certificates.map((doc) => (
                  <ProofCard key={doc._id} document={doc} type="certificate" />
                ))}
              </div>
            </motion.div>
          )}

          {/* ── Process Proof ── */}
          {version.visibilityConfig?.showProcessProof && processProofs.length > 0 && (
            <motion.div variants={fadeUp}>
              <SectionHeader icon={CheckCircle2} title="Quality Practices" subtitle="Process verification & checks" />
              <div className="grid sm:grid-cols-2 gap-4">
                {processProofs.map((doc) => (
                  <ProofCard key={doc._id} document={doc} type="process" />
                ))}
              </div>
            </motion.div>
          )}

          {/* ── AI Explainer ── */}
          <motion.div variants={fadeUp}>
            <AIExplainer publicToken={publicToken} />
          </motion.div>

          {/* ── Footer CTA ── */}
          <motion.div variants={fadeUp}>
            <div className="glow-line my-10" />
            <GlassCard className="text-center space-y-5 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-brand-500/[0.03] to-sky-500/[0.02]" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500/20 to-sky-500/20 border border-brand-500/15 flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck className="w-6 h-6 text-brand-400" />
                </div>
                <h3 className="text-lg font-display font-semibold text-white">Are you a buyer?</h3>
                <p className="text-surface-400 text-sm max-w-md mx-auto">
                  Access the full audit pack, lab reports, and compliance documents through our buyer portal.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4">
                  <Button variant="primary" onClick={() => window.location.href = '/login'}>
                    Request audit access <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button variant="secondary">
                    <MessageSquare className="w-4 h-4" /> Contact support
                  </Button>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* ── Disclaimer ── */}
          <motion.div variants={fadeUp} className="text-center text-xs text-surface-600 space-y-1.5 pt-6 pb-10">
            <div className="divider" />
            <p>This page presents document copies for informational purposes.</p>
            <p>For full verification, buyers can request access through the portal.</p>
            <p className="text-surface-700 flex items-center justify-center gap-1.5 mt-3">
              <Leaf className="w-3 h-3" />
              Powered by TrustLayer · {new Date().getFullYear()}
            </p>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="section-accent flex items-start gap-3 mb-6 mt-12">
      <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0 trust-glow">
        <Icon className="w-5 h-5 text-brand-400" />
      </div>
      <div>
        <h2 className="text-lg font-display font-semibold text-white tracking-tight">{title}</h2>
        <p className="text-sm text-surface-500 mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}
