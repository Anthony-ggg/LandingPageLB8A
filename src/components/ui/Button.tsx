import { Children, cloneElement, type ReactElement, forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'brand' | 'outline' | 'ghost' | 'text';
  size?: 'sm' | 'md' | 'lg';
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'brand', size = 'md', disabled, asChild, children, ...props }, ref) => {
    const base =
      'inline-flex items-center justify-center gap-2 rounded font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-mauve focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';

    const variants = {
      brand:
        'bg-mauve text-white hover:bg-plum active:bg-[#734866] shadow-sm',
      outline:
        'border border-lavender/60 bg-white text-charcoal hover:bg-[#FFF9FC] active:bg-lavender/20',
      ghost:
        'bg-transparent text-text-muted hover:bg-[#FFF9FC] active:bg-lavender/20',
      text: 'bg-transparent text-mauve hover:underline active:opacity-70',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-5 py-2.5 text-sm',
      lg: 'px-7 py-3 text-base',
    };

    const mergedClassName = cn(base, variants[variant], sizes[size], className);

    if (asChild) {
      const child = Children.only(children) as ReactElement & { props: any };
      return cloneElement(child, {
        className: cn(mergedClassName, child.props.className),
        ...(disabled ? { 'aria-disabled': true } : {}),
        ...props,
      } as any);
    }

    return (
      <button
        ref={ref}
        className={mergedClassName}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
export type { ButtonProps };
