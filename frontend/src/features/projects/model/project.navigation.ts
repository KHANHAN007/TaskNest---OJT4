import type { MyProjectItem } from './project.types';

export function findProject(projects: MyProjectItem[], id: string) {
  const aliases: Record<string, string> = {
    p1: 'p-1',
    p2: 'p-2',
    p3: 'p-3',
    p4: 'p-4',
    'website-tasknest': 'p-1',
    'brand-refresh': 'p-2',
    'growth-q3': 'p-3',
    'nghien-cuu-2024': 'p-4',
  };
  return projects.find((project) => project.id === (aliases[id] ?? id));
}
