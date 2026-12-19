'use client';
import * as React from 'react';
import { X, ChevronDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'dark'; size?: 'default' | 'sm' | 'icon' }>(
  ({ className, variant = 'primary', size = 'default', ...props }, ref) => (
    <button ref={ref} className={cn(
      'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[12px] font-medium transition-all disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine/30',
      variant === 'primary' && 'bg-wine text-white hover:bg-wine-dark shadow-sm',
      variant === 'dark' && 'bg-ink text-cream hover:bg-wine',
      variant === 'outline' && 'border border-ink/12 bg-white text-ink hover:border-ink/30 hover:bg-ink/[0.02]',
      variant === 'ghost' && 'text-stone hover:bg-ink/[0.05] hover:text-ink',
      variant === 'danger' && 'bg-red-600 text-white hover:bg-red-700',
      size === 'default' && 'h-10 px-4', size === 'sm' && 'h-8 px-3 text-[11px]', size === 'icon' && 'h-9 w-9',
      className,
    )} {...props} />
  ),
);
Button.displayName = 'Button';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn('input-admin', className)} {...props} />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn('input-admin h-auto min-h-[90px] py-2.5', className)} {...props} />
));
Textarea.displayName = 'Textarea';

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn('input-admin appearance-none pr-9', className)} {...props}>{children}</select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone" />
    </div>
  );
}

export function Field({ label, children, hint, className }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  return <div className={className}><label className="label-admin">{label}</label>{children}{hint && <p className="mt-1 text-[11px] text-stone">{hint}</p>}</div>;
}

const badgeStyles: Record<string, string> = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200', blue: 'bg-blue-50 text-blue-700 border-blue-200', amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200', gray: 'bg-stone/10 text-stone border-stone/20', wine: 'bg-wine-soft text-wine border-wine/20', purple: 'bg-purple-50 text-purple-700 border-purple-200',
};
export function Badge({ children, tone = 'gray', className }: { children: React.ReactNode; tone?: keyof typeof badgeStyles; className?: string }) {
  return <span className={cn('inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide', badgeStyles[tone] || badgeStyles.gray, className)}>{children}</span>;
}

export function statusTone(status: string): keyof typeof badgeStyles {
  const map: Record<string, keyof typeof badgeStyles> = {
    ACTIVE: 'green', PAID: 'green', DELIVERED: 'green', COMPLETED: 'green', SENT: 'green', APPROVED: 'blue', CONFIRMED: 'blue', SHIPPED: 'blue', IN_TRANSIT: 'blue', PACKED: 'blue', OUT_FOR_DELIVERY: 'blue', RECEIVED: 'blue', SCHEDULED: 'purple',
    DRAFT: 'gray', ARCHIVED: 'gray', CANCELLED: 'red', FAILED: 'red', REJECTED: 'red', PENDING: 'amber', PROCESSING: 'amber', REQUESTED: 'amber', REFUNDED: 'purple', PARTIALLY_REFUNDED: 'purple', RETURNED: 'gray', RETURNED_ORDER: 'gray', PAUSED: 'amber', ACTIVE_CAMPAIGN: 'green',
  };
  return map[status] || 'gray';
}

export function Modal({ open, onClose, title, description, children, size = 'md', footer }: { open: boolean; onClose: () => void; title: string; description?: string; children: React.ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl'; footer?: React.ReactNode }) {
  if (!open) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto p-4 sm:p-6">
      <div className="fixed inset-0 animate-fade-in bg-ink/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cn('relative my-4 w-full animate-fade-up rounded-2xl bg-white shadow-2xl', widths[size])}>
        <div className="flex items-start justify-between gap-4 border-b border-ink/[0.06] px-6 py-4">
          <div><h3 className="font-display text-2xl leading-tight">{title}</h3>{description && <p className="mt-1 text-xs text-stone">{description}</p>}</div>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full text-stone hover:bg-ink/5 hover:text-ink"><X className="h-4 w-4" /></button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2.5 border-t border-ink/[0.06] px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><h1 className="font-display text-[32px] leading-none tracking-[-0.01em]">{title}</h1>{subtitle && <p className="mt-2 text-sm text-stone">{subtitle}</p>}</div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) { return <Loader2 className={cn('h-4 w-4 animate-spin', className)} />; }
export function EmptyState({ icon: Icon, title, text, action }: { icon: any; title: string; text: string; action?: React.ReactNode }) {
  return <div className="flex flex-col items-center px-6 py-16 text-center"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink/[0.04]"><Icon className="h-5 w-5 text-stone" /></div><p className="mt-4 font-display text-xl">{title}</p><p className="mt-1 max-w-xs text-xs text-stone">{text}</p>{action && <div className="mt-5">{action}</div>}</div>;
}
export function Tabs({ tabs, active, onChange }: { tabs: { key: string; label: string; count?: number }[]; active: string; onChange: (k: string) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-ink/[0.07] no-scrollbar">
      {tabs.map((t) => (
        <button key={t.key} onClick={() => onChange(t.key)} className={cn('relative whitespace-nowrap px-4 pb-3 pt-1 text-[12px] font-medium transition-colors', active === t.key ? 'text-wine' : 'text-stone hover:text-ink')}>
          {t.label}{t.count !== undefined && <span className="ml-1.5 rounded-full bg-ink/[0.06] px-1.5 py-0.5 text-[10px]">{t.count}</span>}
          {active === t.key && <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-wine" />}
        </button>
      ))}
    </div>
  );
}
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex items-center gap-2.5 text-sm">
      <span className={cn('relative h-5 w-9 rounded-full transition-colors', checked ? 'bg-wine' : 'bg-ink/15')}><span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all', checked ? 'left-[18px]' : 'left-0.5')} /></span>
      {label && <span>{label}</span>}
    </button>
  );
}
