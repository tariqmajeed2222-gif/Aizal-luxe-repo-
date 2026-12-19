import * as React from 'react';
import { cn } from '@/lib/utils';
const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn('flex min-h-[110px] w-full border border-ink/15 bg-white/70 px-4 py-3 text-sm text-ink placeholder:text-stone/60 focus:border-wine focus:outline-none disabled:opacity-50', className)} {...props} />
));
Textarea.displayName = 'Textarea';
export { Textarea };
