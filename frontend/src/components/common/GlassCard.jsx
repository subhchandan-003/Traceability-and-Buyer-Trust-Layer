import { motion } from 'framer-motion';

export default function GlassCard({ children, className = '', hover = true, accent = false, delay = 0, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`${accent ? 'glass-card-accent' : 'glass-card'} ${hover ? '' : 'hover:bg-white/[0.04] hover:border-white/[0.08] hover:shadow-none hover:translate-y-0'} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
