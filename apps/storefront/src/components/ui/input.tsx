import * as React from 'react';
import { cn } from '@/lib/utils';
const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn('flex h-12 w-full border border-ink/15 bg-white/70 px-4 text-sm text-ink placeholder:text-stone/60 transition-colors focus:border-wine focus:outline-none disabled:opacity-50', className)} {...props} />
));
Input.displayName = 'Input';
export { Input };
