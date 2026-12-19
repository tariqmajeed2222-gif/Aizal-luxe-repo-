import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva('inline-flex items-center justify-center gap-2 whitespace-nowrap text-[11px] font-medium uppercase tracking-wide2 transition-all duration-300 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine focus-visible:ring-offset-2', {
  variants: {
    variant: {
      default: 'h-12 px-8 bg-wine text-cream hover:bg-wine-dark',
      dark: 'h-12 px-8 bg-ink text-cream hover:bg-wine',
      outline: 'h-12 px-8 border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-cream',
      ghost: 'h-10 px-4 text-ink hover:bg-ink/5',
      light: 'h-12 px-8 bg-cream text-ink hover:bg-wine hover:text-cream',
      destructive: 'h-10 px-5 bg-red-700 text-white hover:bg-red-800',
    },
    size: { default: '', sm: 'h-9 px-5 text-[10px]', icon: 'h-10 w-10 p-0', lg: 'h-14 px-10' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean }
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
});
Button.displayName = 'Button';
export { Button, buttonVariants };
