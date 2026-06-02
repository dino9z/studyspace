import type { ReactNode } from 'react';

export function Panel({
  title,
  children,
  className = '',
  collapsed,
  onToggle,
  badge,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  collapsed?: boolean;
  onToggle?: () => void;
  badge?: number;
}) {
  return (
    <div
      className={`panel-glass flex flex-col overflow-hidden transition-all duration-300 ${className} ${
        collapsed ? 'max-h-12' : ''
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center justify-between gap-2 px-4 py-3 text-left font-theme text-sm font-semibold text-ink hover:bg-black/5"
      >
        <span>{title}</span>
        <span className="flex items-center gap-2 text-muted">
          {badge !== undefined && badge > 0 && (
            <span className="rounded-full bg-accent px-2 py-0.5 text-xs text-white">
              {badge}
            </span>
          )}
          <span className="text-xs">{collapsed ? '▸' : '▾'}</span>
        </span>
      </button>
      {!collapsed && <div className="flex-1 overflow-hidden px-3 pb-3">{children}</div>}
    </div>
  );
}
