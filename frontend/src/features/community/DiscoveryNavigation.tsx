import { Icon, type IconName } from '../../shared/ui/Icon';

type DiscoverySection = 'requests' | 'teams' | 'opportunities';

const sections: {
  id: DiscoverySection;
  href: string;
  label: string;
  description: string;
  icon: IconName;
}[] = [
  {
    id: 'requests',
    href: '/requests',
    label: 'Dự án',
    description: 'Tìm yêu cầu phù hợp',
    icon: 'search',
  },
  {
    id: 'teams',
    href: '/teams',
    label: 'Đội phát triển',
    description: 'Khám phá năng lực đội',
    icon: 'users',
  },
  {
    id: 'opportunities',
    href: '/teams?view=recruiting',
    label: 'Cơ hội tham gia',
    description: 'Tìm vị trí phù hợp',
    icon: 'plus',
  },
];

function activeSection(pathname: string, search: string): DiscoverySection {
  if (pathname === '/requests' || pathname.startsWith('/requests/'))
    return 'requests';
  if (
    pathname === '/teams' &&
    ['recruiting', 'applications'].includes(
      new URLSearchParams(search).get('view') ?? '',
    )
  )
    return 'opportunities';
  return 'teams';
}

export function DiscoveryNavigation({
  pathname,
  search,
}: {
  pathname: string;
  search: string;
}) {
  const active = activeSection(pathname, search);
  return (
    <nav
      aria-label="Khám phá dự án và đội phát triển"
      className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-panel p-1.5 shadow-panel sm:gap-2 sm:p-2"
    >
      {sections.map((section) => {
        const selected = section.id === active;
        return (
          <a
            key={section.id}
            href={section.href}
            aria-current={selected ? 'page' : undefined}
            className={
              'group flex min-w-0 items-center gap-2 rounded-xl px-2.5 py-2.5 transition sm:gap-3 sm:px-4 ' +
              (selected
                ? 'bg-surface text-accent shadow-sm ring-1 ring-line'
                : 'text-muted hover:bg-surface hover:text-ink')
            }
          >
            <span
              className={
                'flex size-8 shrink-0 items-center justify-center rounded-lg ' +
                (selected ? 'bg-tint text-accent' : 'bg-surface text-muted group-hover:text-accent')
              }
            >
              <Icon name={section.icon} size={16} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold sm:text-sm">
                {section.label}
              </span>
              <span className="mt-0.5 hidden truncate text-[11px] text-muted sm:block">
                {section.description}
              </span>
            </span>
          </a>
        );
      })}
    </nav>
  );
}
