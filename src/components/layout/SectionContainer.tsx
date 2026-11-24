import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionContainerProps {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}

export function SectionContainer({
  children,
  className,
  padded = true,
}: SectionContainerProps) {
  return (
    <section className={cn(padded ? 'py-16 md:py-20' : '', className)}>
      <div className="container px-4 md:px-6">{children}</div>
    </section>
  );
}

interface SectionHeaderProps {
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeader({
  title,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn('text-center max-w-3xl mx-auto mb-16 md:mb-20', className)}>
      <h2 className="text-4xl md:text-5xl font-bold text-charcoal tracking-tight mb-4 font-serif">
        {title}
      </h2>
      {description && (
        <p className="text-lg text-text-muted">{description}</p>
      )}
    </div>
  );
}
