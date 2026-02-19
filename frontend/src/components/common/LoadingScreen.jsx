export default function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="noise-overlay" />
      <div className="text-center space-y-5">
        <div className="relative w-20 h-20 mx-auto">
          <div className="absolute inset-0 rounded-full border-2 border-white/[0.06]" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand-500 animate-spin" />
          <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-sky-500 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          <div className="absolute inset-4 rounded-full border border-transparent border-t-violet-500/50 animate-spin" style={{ animationDuration: '2s' }} />
          <div className="absolute inset-0 rounded-full" style={{ boxShadow: '0 0 30px rgba(34, 197, 94, 0.08)' }} />
        </div>
        <p className="text-surface-400 text-sm font-medium tracking-wide">{message}</p>
      </div>
    </div>
  );
}
