import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Package, Calendar, MapPin, Scale, Download,
  FileText, ShieldCheck, FlaskConical, MessageSquare,
  Sparkles, ClipboardCheck, Send, CheckCircle2, AlertTriangle
} from 'lucide-react';
import api from '../../services/api';
import GlassCard from '../common/GlassCard';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import LoadingScreen from '../common/LoadingScreen';
import BatchTimeline from '../public/BatchTimeline';
import ProofCard from '../public/ProofCard';
import AIExplainer from '../public/AIExplainer';
import { useAuth } from '../../contexts/AuthContext';

const tabs = [
  { id: 'overview', label: 'Overview', icon: Package },
  { id: 'compliance', label: 'Compliance Pack', icon: ShieldCheck },
  { id: 'qa', label: 'QA Notes', icon: ClipboardCheck },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
];

export default function BatchDealRoom() {
  const { batchId } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [downloading, setDownloading] = useState(false);

  const isAuditor = user?.role === 'AUDITOR';

  useEffect(() => {
    const load = async () => {
      try {
        const { data: res } = await api.get(`/buyer/batches/${batchId}`);
        setData(res);
        // Load messages
        const { data: msgRes } = await api.get(`/buyer/batches/${batchId}/messages`);
        setMessages(msgRes.messages || []);
      } catch (err) {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [batchId]);

  const handleDownloadPack = async () => {
    setDownloading(true);
    try {
      await api.get(`/buyer/batches/${batchId}/audit-pack`);
      // In real app this would trigger a download
    } catch {}
    setDownloading(false);
  };

  const handleSendMessage = async () => {
    if (!newMsg.trim() || isAuditor) return;
    try {
      const { data: res } = await api.post(`/buyer/batches/${batchId}/messages`, { body: newMsg });
      setMessages((prev) => [...prev, res.message]);
      setNewMsg('');
    } catch {}
  };

  if (loading) return <LoadingScreen message="Loading deal room..." />;
  if (!data) {
    return (
      <div className="text-center py-20">
        <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
        <p className="text-surface-400">Access denied or batch not found.</p>
        <Link to="/buyer" className="btn-ghost mt-4 inline-flex">
          <ArrowLeft className="w-4 h-4" /> Back to batches
        </Link>
      </div>
    );
  }

  const { batch, documents } = data;
  const product = batch.productId;
  const labReports = documents.filter((d) => d.docType === 'lab_report');
  const certificates = documents.filter((d) => d.docType === 'certificate');
  const processProofs = documents.filter((d) => d.docType === 'process_proof' || d.docType === 'image');

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div>
        <Link to="/buyer" className="btn-ghost text-xs mb-3 inline-flex">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to batches
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {isAuditor && <StatusBadge variant="info" label="Read-only Auditor Mode" />}
            </div>
            <h1 className="text-2xl font-display font-bold text-white tracking-tight">{product?.name || 'Batch'}</h1>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-surface-500 mt-1">
              <span className="font-mono">{batch.batchCode}</span>
              {batch.packDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(batch.packDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
              {batch.originTags?.region && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {batch.originTags.region}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Scale className="w-3.5 h-3.5" /> {batch.quantity} {batch.unit}
              </span>
            </div>
          </div>
          <Button variant="primary" onClick={handleDownloadPack} loading={downloading}>
            <Download className="w-4 h-4" /> Download Audit Pack
          </Button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-1 p-1 glass rounded-xl overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                active
                  ? 'bg-white/[0.08] text-white'
                  : 'text-surface-500 hover:text-surface-300 hover:bg-white/[0.03]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── Tab Content ── */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard label="Documents" value={documents.length} icon={FileText} />
              <StatCard label="Lab Reports" value={labReports.length} icon={FlaskConical} />
              <StatCard label="Certificates" value={certificates.length} icon={ShieldCheck} />
              <StatCard label="Status" value={batch.status} icon={CheckCircle2} />
            </div>

            {/* Timeline */}
            {batch.traceTimeline?.length > 0 && (
              <GlassCard>
                <h3 className="text-sm font-semibold text-white mb-4">Trace Timeline</h3>
                <BatchTimeline timeline={batch.traceTimeline} />
              </GlassCard>
            )}
          </div>
        )}

        {activeTab === 'compliance' && (
          <div className="space-y-6">
            {labReports.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-surface-300 mb-3">Lab Reports</h3>
                {labReports.map((doc) => (
                  <ProofCard key={doc._id} document={doc} type="lab" />
                ))}
              </div>
            )}
            {certificates.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-surface-300 mb-3">Certificates</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {certificates.map((doc) => (
                    <ProofCard key={doc._id} document={doc} type="certificate" />
                  ))}
                </div>
              </div>
            )}
            {processProofs.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-surface-300 mb-3">Process Proof</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {processProofs.map((doc) => (
                    <ProofCard key={doc._id} document={doc} type="process" />
                  ))}
                </div>
              </div>
            )}

            <AIExplainer batchId={batchId} scope="buyer" />
          </div>
        )}

        {activeTab === 'qa' && (
          <GlassCard>
            <h3 className="text-sm font-semibold text-white mb-3">QA Notes & Clarifications</h3>
            <p className="text-sm text-surface-500">
              No QA notes have been added to this batch yet. Contact the FPO admin for clarifications.
            </p>
          </GlassCard>
        )}

        {activeTab === 'messages' && (
          <div className="space-y-4">
            <GlassCard className="max-h-96 overflow-y-auto space-y-3">
              {messages.length === 0 ? (
                <p className="text-sm text-surface-500 text-center py-8">
                  No messages yet. Start a conversation.
                </p>
              ) : (
                messages.map((msg, i) => {
                  const isMe = msg.senderId?._id === user?._id;
                  return (
                    <div key={msg._id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm ${
                          isMe
                            ? 'bg-brand-500/15 text-brand-100 rounded-br-md border border-brand-500/10'
                            : 'bg-white/[0.05] text-surface-300 rounded-bl-md border border-white/[0.06]'
                        }`}
                      >
                        <p className="text-xs font-medium mb-0.5 opacity-60">
                          {msg.senderId?.name || 'User'}
                        </p>
                        <p>{msg.body}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </GlassCard>

            {!isAuditor && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMsg}
                  onChange={(e) => setNewMsg(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="input flex-1"
                />
                <Button onClick={handleSendMessage}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon }) {
  return (
    <GlassCard className="text-center py-5 relative overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
      <Icon className="w-5 h-5 text-brand-400 mx-auto mb-2" />
      <p className="text-xl font-display font-bold text-white">{value}</p>
      <p className="text-xs text-surface-500 mt-0.5 tracking-wide">{label}</p>
    </GlassCard>
  );
}
