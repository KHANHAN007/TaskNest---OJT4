import type { ReactNode } from 'react';
import { Panel } from './Panel';

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <Panel className="flex min-h-48 flex-col items-center justify-center text-center"><h2 className="font-semibold text-strong">{title}</h2>{description && <p className="mt-2 max-w-md text-sm text-muted">{description}</p>}{action && <div className="mt-4">{action}</div>}</Panel>;
}
