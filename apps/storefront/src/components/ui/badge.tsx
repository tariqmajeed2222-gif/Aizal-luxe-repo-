import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const badgeVariants = cva('inline-flex items-center px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide2', {
  variants: { variant: { default: 'bg-wine text-cream', outline: 'border border-ink/20 text-ink', gold: 'bg-gold text-white', dark: 'bg-ink text-cream', soft: 'bg-wine-soft text-wine', green: 'bg-emerald-100 text-emerald-800', amber: 'bg-amber-100 text-amber-800', red: 'bg-red-100 text-red-800', blue: 'bg-blue-100 text-blue-800', gray: 'bg-stone/15 text-stone' } },
  defaultVariants: { variant: 'default' },
});
export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}
function Badge({ className, variant, ...props }: BadgeProps) { return <div className={cn(badgeVariants({ variant }), className)} {...props} />; }
export { Badge, badgeVariants };
