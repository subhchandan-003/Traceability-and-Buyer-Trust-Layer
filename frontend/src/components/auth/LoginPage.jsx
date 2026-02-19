import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Leaf, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../common/Button';
import Input from '../common/Input';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (['ADMIN', 'QA', 'PUBLISHER'].includes(user.role)) {
        navigate('/admin');
      } else {
        navigate('/buyer');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      {/* Noise overlay */}
      <div className="noise-overlay" />

      {/* Background ambience with floating orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-brand-500/[0.05] rounded-full blur-[140px] animate-orb-float" />
        <div className="absolute bottom-[10%] left-[10%] w-[500px] h-[400px] bg-violet-500/[0.04] rounded-full blur-[120px] animate-orb-float-delay" />
        <div className="absolute top-[60%] right-[5%] w-[300px] h-[300px] bg-sky-500/[0.03] rounded-full blur-[100px] animate-orb-float-slow" />
        {/* Dot grid */}
        <div className="absolute inset-0 dot-grid opacity-30" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-brand-500/20 animate-gentle-pulse"
          >
            <Leaf className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="font-display text-3xl font-bold text-white tracking-tight">Welcome back</h1>
          <p className="text-surface-500 text-sm mt-2">Sign in to access your portal</p>
        </div>

        <div className="glass-strong p-8 relative overflow-hidden">
          {/* Accent top line */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent" />

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-sm text-rose-300 text-center"
              >
                {error}
              </motion.div>
            )}

            <div className="relative">
              <Input
                label="User ID"
                type="text"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail className="absolute right-4 top-[38px] w-4 h-4 text-surface-600 pointer-events-none" />
            </div>

            <div className="relative">
              <Input
                label="Password"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-[38px] text-surface-600 hover:text-surface-400 transition-colors"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <Button type="submit" loading={loading} className="w-full">
              Sign in <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="divider" />

          <div className="text-center space-y-2">
            <p className="text-xs text-surface-600">
              Demo accounts available — see the README for credentials.
            </p>
            <p className="text-[10px] text-surface-700 flex items-center justify-center gap-1">
              <Leaf className="w-2.5 h-2.5" /> Powered by TrustLayer
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
