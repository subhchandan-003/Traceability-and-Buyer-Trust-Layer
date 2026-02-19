import { motion } from 'framer-motion';
import { ShieldAlert } from 'lucide-react';
import Button from './Button';

export default function EmptyState({ icon: Icon = ShieldAlert, title, description, action, onAction }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="w-18 h-18 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mb-5 relative">
        <div className="absolute inset-0 rounded-2xl" style={{ boxShadow: '0 0 40px rgba(34, 197, 94, 0.04)' }} />
        <Icon className="w-9 h-9 text-surface-500" />
      </div>
      <h3 className="text-lg font-display font-semibold text-surface-300 mb-1.5">{title}</h3>
      {description && <p className="text-sm text-surface-500 max-w-sm leading-relaxed">{description}</p>}
      {action && (
        <Button variant="secondary" className="mt-5" onClick={onAction}>
          {action}
        </Button>
      )}
    </motion.div>
  );
}
