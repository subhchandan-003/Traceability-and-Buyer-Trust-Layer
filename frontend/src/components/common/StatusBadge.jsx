import clsx from 'clsx';
import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';

const variantMap = {
  success: { classes: 'chip-success', Icon: CheckCircle },
  warning: { classes: 'chip-warning', Icon: AlertTriangle },
  danger:  { classes: 'chip-danger',  Icon: XCircle },
  info:    { classes: 'chip-info',    Icon: Info },
  default: { classes: 'chip',         Icon: null },
};

export default function StatusBadge({ variant = 'default', label, className = '' }) {
  const { classes, Icon } = variantMap[variant] || variantMap.default;
  return (
    <span className={clsx(classes, className)}>
      {Icon && <Icon className="w-3 h-3" />}
      {label}
    </span>
  );
}
