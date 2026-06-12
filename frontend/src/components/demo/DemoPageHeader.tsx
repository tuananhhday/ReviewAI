import type { ReactNode } from 'react';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function DemoPageHeader({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cx('flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between', className)}>
      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-normal text-emerald-700">{eyebrow}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-normal text-slate-950">{title}</h1>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">{description}</p>
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">{action}</div>}
    </header>
  );
}
