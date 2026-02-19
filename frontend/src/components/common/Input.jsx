import clsx from 'clsx';

export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="input-label">{label}</label>}
      <input
        className={clsx('input', error && 'border-rose-500/50 focus:border-rose-500', className)}
        {...props}
      />
      {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
    </div>
  );
}
