import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Package, Calendar, MapPin, Scale, Eye,
  Upload, QrCode, ShieldCheck, FileText, Send,
  CheckCircle2, XCircle, Clock, Globe, Lock,
  FlaskConical, Image, Award, Download
} from 'lucide-react';
import api from '../../services/api';
import GlassCard from '../common/GlassCard';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import LoadingScreen from '../common/LoadingScreen';
import Modal from '../common/Modal';
import Input from '../common/Input';
import BatchTimeline from '../public/BatchTimeline';

export default function AdminBatchDetail() {
  const { batchId } = useParams();
  const [batch, setBatch] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Publishing
  const [publishing, setPublishing] = useState(false);
  const [qrModal, setQrModal] = useState(false);
  const [qrData, setQrData] = useState(null);

  // Upload
  const [uploadModal, setUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    docType: 'lab_report',
    visibility: 'public',
    title: '',
    issuer: '',
    validFrom: '',
    validTo: '',
  });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [bRes, dRes] = await Promise.all([
          api.get(`/admin/batches/${batchId}`),
          api.get(`/admin/batches/${batchId}/documents`),
        ]);
        setBatch(bRes.data.batch);
        setDocuments(dRes.data.documents || []);
      } catch {}
      setLoading(false);
    };
    load();
  }, [batchId]);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const { data } = await api.post(`/admin/batches/${batchId}/publish`, {
        visibilityConfig: {
          showLabResults: true,
          showCertificates: true,
          showProcessProof: true,
          showTimeline: true,
        },
        publicSummary: {
          headline: `Verified batch from ${batch.originTags?.region || 'source'} — fully documented and traceable`,
          trustChips: [
            { label: 'Lab Tested', icon: 'flask', active: true },
            { label: 'Fully Traceable', icon: 'timeline', active: true },
            { label: 'Docs Available', icon: 'file', active: true },
          ],
        },
      });
      setQrData(data);
      setQrModal(true);
      setBatch((prev) => prev ? { ...prev, status: 'published' } : prev);
    } catch {}
    setPublishing(false);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('batchId', batchId);
      Object.entries(uploadForm).forEach(([k, v]) => fd.append(k, v));

      const { data } = await api.post('/admin/documents/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDocuments((prev) => [data.document, ...prev]);
      setUploadModal(false);
      setFile(null);
      setUploadForm({ docType: 'lab_report', visibility: 'public', title: '', issuer: '', validFrom: '', validTo: '' });
    } catch {}
    setUploading(false);
  };

  const handleApprove = async (docId) => {
    try {
      const { data } = await api.post(`/admin/documents/${docId}/approve`);
      setDocuments((prev) =>
        prev.map((d) => (d._id === docId ? data.document : d))
      );
    } catch {}
  };

  if (loading) return <LoadingScreen message="Loading batch..." />;
  if (!batch) return <p className="text-center text-surface-500 py-20">Batch not found</p>;

  const product = batch.productId;
  const statusVariant = (s) => ({ published: 'success', ready: 'info', draft: 'warning', archived: 'default' }[s] || 'default');

  const docTypeIcon = (t) => {
    const map = { lab_report: FlaskConical, certificate: Award, process_proof: CheckCircle2, image: Image, other: FileText };
    return map[t] || FileText;
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'documents', label: `Documents (${documents.length})` },
    { id: 'publish', label: 'Publish & QR' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link to="/admin" className="btn-ghost text-xs mb-3 inline-flex">
          <ArrowLeft className="w-3.5 h-3.5" /> All batches
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <StatusBadge variant={statusVariant(batch.status)} label={batch.status} />
              <span className="text-xs text-surface-600 font-mono">{batch.batchCode}</span>
            </div>
            <h1 className="text-2xl font-display font-bold text-white tracking-tight">{product?.name || 'Batch'}</h1>
            <div className="flex flex-wrap gap-x-4 text-sm text-surface-500 mt-1">
              {batch.packDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(batch.packDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
              {batch.originTags?.region && (
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {batch.originTags.region}</span>
              )}
              <span className="flex items-center gap-1"><Scale className="w-3.5 h-3.5" /> {batch.quantity} {batch.unit}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setUploadModal(true)}>
              <Upload className="w-4 h-4" /> Upload Evidence
            </Button>
            <Button onClick={handlePublish} loading={publishing}>
              <QrCode className="w-4 h-4" /> Publish & Generate QR
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 glass rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white/[0.08] text-white'
                : 'text-surface-500 hover:text-surface-300 hover:bg-white/[0.03]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <GlassCard>
                <h3 className="text-sm font-semibold text-surface-400 mb-3">Origin Tags</h3>
                <div className="space-y-2">
                  <InfoRow label="Region" value={batch.originTags?.region} />
                  <InfoRow label="Cluster" value={batch.originTags?.cluster} />
                  <InfoRow label="Hub" value={batch.originTags?.hub} />
                </div>
              </GlassCard>
              <GlassCard>
                <h3 className="text-sm font-semibold text-surface-400 mb-3">Batch Info</h3>
                <div className="space-y-2">
                  <InfoRow label="Batch Code" value={batch.batchCode} mono />
                  <InfoRow label="Quantity" value={`${batch.quantity} ${batch.unit}`} />
                  <InfoRow label="Status" value={batch.status} />
                </div>
              </GlassCard>
            </div>

            {batch.traceTimeline?.length > 0 && (
              <GlassCard>
                <h3 className="text-sm font-semibold text-white mb-4">Trace Timeline</h3>
                <BatchTimeline timeline={batch.traceTimeline} />
              </GlassCard>
            )}
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="space-y-4">
            {documents.length === 0 ? (
              <GlassCard className="text-center py-12">
                <FileText className="w-10 h-10 text-surface-600 mx-auto mb-3" />
                <p className="text-surface-400">No documents uploaded yet.</p>
                <Button variant="secondary" className="mt-3" onClick={() => setUploadModal(true)}>
                  <Upload className="w-4 h-4" /> Upload first document
                </Button>
              </GlassCard>
            ) : (
              documents.map((doc, i) => {
                const DIcon = docTypeIcon(doc.docType);
                const statusV = { approved: 'success', pending_review: 'warning', rejected: 'danger' }[doc.status] || 'default';
                return (
                  <GlassCard key={doc._id} delay={i * 0.04}>
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0">
                        <DIcon className="w-5 h-5 text-brand-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h4 className="text-sm font-semibold text-white">{doc.title}</h4>
                          <StatusBadge variant={statusV} label={doc.status?.replace('_', ' ')} />
                          <span className={`chip text-[10px] ${doc.visibility === 'public' ? 'chip-info' : 'chip-warning'}`}>
                            {doc.visibility === 'public' ? <Globe className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                            {doc.visibility}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-x-3 text-xs text-surface-500">
                          <span>{doc.docType.replace(/_/g, ' ')}</span>
                          {doc.issuer && <span>Issuer: {doc.issuer}</span>}
                          {doc.validTo && (
                            <span>
                              Expires: {new Date(doc.validTo).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        {doc.status === 'pending_review' && (
                          <Button variant="secondary" className="text-xs py-1.5 px-3" onClick={() => handleApprove(doc._id)}>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                          </Button>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'publish' && (
          <div className="space-y-6">
            <GlassCard>
              <h3 className="text-sm font-semibold text-white mb-2">Public Page Preview</h3>
              <p className="text-sm text-surface-500 mb-4">
                Publishing generates a QR code and a public link that consumers can scan to view verified batch information.
              </p>

              {/* Document completeness check */}
              <div className="space-y-2 mb-6">
                <DocCheck label="Lab report" present={documents.some((d) => d.docType === 'lab_report' && d.status === 'approved')} />
                <DocCheck label="Certificate" present={documents.some((d) => d.docType === 'certificate' && d.status === 'approved')} />
                <DocCheck label="Process proof" present={documents.some((d) => (d.docType === 'process_proof' || d.docType === 'image') && d.status === 'approved')} />
                <DocCheck label="Trace timeline" present={batch.traceTimeline?.length > 0} />
              </div>

              <Button onClick={handlePublish} loading={publishing}>
                <QrCode className="w-4 h-4" /> Publish & Generate QR Code
              </Button>
            </GlassCard>

            {batch.latestPublishedVersionId && (
              <GlassCard>
                <h3 className="text-sm font-semibold text-white mb-2">Latest Published Version</h3>
                <p className="text-xs text-surface-500">
                  Version ID: <span className="font-mono">{batch.latestPublishedVersionId._id || batch.latestPublishedVersionId}</span>
                </p>
              </GlassCard>
            )}
          </div>
        )}
      </motion.div>

      {/* Upload Modal */}
      <Modal open={uploadModal} onClose={() => setUploadModal(false)} title="Upload Evidence" maxWidth="max-w-lg">
        <form onSubmit={handleUpload} className="space-y-4">
          <Input
            label="Document Title"
            placeholder="e.g. Microbiological Analysis Report"
            value={uploadForm.title}
            onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
            required
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Document Type</label>
              <select className="input" value={uploadForm.docType} onChange={(e) => setUploadForm({ ...uploadForm, docType: e.target.value })}>
                <option value="lab_report">Lab Report</option>
                <option value="certificate">Certificate</option>
                <option value="process_proof">Process Proof</option>
                <option value="image">Image</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="input-label">Visibility</label>
              <select className="input" value={uploadForm.visibility} onChange={(e) => setUploadForm({ ...uploadForm, visibility: e.target.value })}>
                <option value="public">Public</option>
                <option value="buyer">Buyer Only</option>
              </select>
            </div>
          </div>

          <Input label="Issuer" placeholder="e.g. SGS India" value={uploadForm.issuer} onChange={(e) => setUploadForm({ ...uploadForm, issuer: e.target.value })} />

          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Valid From" type="date" value={uploadForm.validFrom} onChange={(e) => setUploadForm({ ...uploadForm, validFrom: e.target.value })} />
            <Input label="Valid Until" type="date" value={uploadForm.validTo} onChange={(e) => setUploadForm({ ...uploadForm, validTo: e.target.value })} />
          </div>

          <div>
            <label className="input-label">File (PDF, JPEG, PNG, WebP — max 10MB)</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setFile(e.target.files[0])}
              className="input py-2 text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-brand-500/20 file:text-brand-300 file:text-xs file:font-medium hover:file:bg-brand-500/30"
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setUploadModal(false)}>Cancel</Button>
            <Button type="submit" loading={uploading}><Upload className="w-4 h-4" /> Upload</Button>
          </div>
        </form>
      </Modal>

      {/* QR Code Modal */}
      <Modal open={qrModal} onClose={() => setQrModal(false)} title="QR Code Generated" maxWidth="max-w-sm">
        {qrData && (
          <div className="text-center space-y-4">
            <div
              className="mx-auto w-48 h-48 bg-white rounded-2xl p-4 flex items-center justify-center"
              dangerouslySetInnerHTML={{ __html: qrData.qr.svg }}
            />
            <p className="text-xs text-surface-500 font-mono break-all">{qrData.qr.url}</p>
            <p className="text-xs text-surface-600">
              Token: <span className="font-mono">{qrData.version.publicToken}</span>
            </p>
            <div className="flex gap-2 justify-center">
              <Button variant="secondary" onClick={() => navigator.clipboard.writeText(qrData.qr.url)}>
                Copy Link
              </Button>
              <Button variant="secondary" onClick={() => {
                const blob = new Blob([qrData.qr.svg], { type: 'image/svg+xml' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `qr-${batch.batchCode}.svg`;
                a.click();
              }}>
                <Download className="w-4 h-4" /> Download SVG
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function InfoRow({ label, value, mono }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-surface-500">{label}</span>
      <span className={`text-white ${mono ? 'font-mono text-xs' : ''}`}>{value || '—'}</span>
    </div>
  );
}

function DocCheck({ label, present }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {present ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
      ) : (
        <XCircle className="w-4 h-4 text-surface-600" />
      )}
      <span className={present ? 'text-surface-300' : 'text-surface-600'}>{label}</span>
    </div>
  );
}
