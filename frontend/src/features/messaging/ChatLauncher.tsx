import { useSession } from '../auth';
import { usePathname } from '../../app/router/usePathname';
import { areaHref, navigateTo } from '../../app/router/location';
import { Icon } from '../../shared/ui/Icon';
import { useChatResource } from './messaging.api';

export function ChatLauncher({ guest = false }: { guest?: boolean }) {
  const session = useSession();
  const pathname = usePathname();
  const user = session.status === 'authenticated' && session.user.emailVerified ? session.user.id : undefined;
  const unread = useChatResource<number>(user ? '/unread' : null, user, 30000);
  if (pathname === '/messages' || pathname === '/setup' || (!user && !guest)) return null;
  const href = user
    ? areaHref('/messages')
    : '/login?returnTo=' + encodeURIComponent(areaHref('/messages'));
  const label = user
    ? unread.data ? `Tin nhắn · ${unread.data} chưa đọc` : 'Tin nhắn'
    : 'Đăng nhập để nhắn tin';
  return (
    <a
      href={href}
      onClick={(event) => {
        if (
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        if (!user) return;
        event.preventDefault();
        navigateTo('/messages');
      }}
      aria-label={label}
      title="Tin nhắn"
      className="fixed bottom-20 right-5 z-30 flex size-12 items-center justify-center rounded-full border border-accent/20 bg-accent text-white shadow-lg transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <Icon name="message" size={23} />
      {!!unread.data && (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full border-2 border-surface bg-danger px-1 text-center text-[10px] font-bold leading-5 text-white">
          {unread.data > 99 ? '99+' : unread.data}
        </span>
      )}
    </a>
  );
}
