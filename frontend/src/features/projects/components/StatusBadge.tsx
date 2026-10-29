import type {
  InvitationStatus,
  JoinRequestStatus,
} from '../model/invitation.types';

type AnyStatus = JoinRequestStatus | InvitationStatus;

interface StatusBadgeProps {
  status: AnyStatus;
}

const statusConfig: Record<
  AnyStatus,
  { label: string; badgeClasses: string; dotClass?: string }
> = {
  CLOSED: { label: 'Đã đóng', badgeClasses: 'border-line bg-panel text-muted' },
  PENDING: {
    label: 'Chờ duyệt',
    badgeClasses:
      'border-amber-500/25 bg-amber-500/10 text-amber-500 dark:text-amber-400 dark:border-amber-500/30',
    dotClass: 'bg-amber-500',
  },
  ACCEPTED: {
    label: 'Đã chấp nhận',
    badgeClasses:
      'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:border-emerald-500/30',
    dotClass: 'bg-emerald-500',
  },
  REJECTED: {
    label: 'Đã từ chối',
    badgeClasses:
      'border-slate-500/25 bg-slate-500/10 text-slate-500 dark:text-slate-400 dark:border-slate-500/30',
    dotClass: 'bg-slate-400',
  },
  DECLINED: {
    label: 'Đã từ chối',
    badgeClasses:
      'border-slate-500/25 bg-slate-500/10 text-slate-500 dark:text-slate-400 dark:border-slate-500/30',
    dotClass: 'bg-slate-400',
  },
  CANCELLED: {
    label: 'Đã hủy',
    badgeClasses:
      'border-slate-500/25 bg-slate-500/10 text-slate-500 dark:text-slate-400 dark:border-slate-500/30',
  },
  EXPIRED: {
    label: 'Đã hết hạn',
    badgeClasses:
      'border-rose-500/25 bg-rose-500/10 text-rose-500 dark:text-rose-400 dark:border-rose-500/30',
    dotClass: 'bg-rose-500',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    badgeClasses: 'border-line bg-surface text-muted',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide transition select-none ${config.badgeClasses}`}
    >
      {config.dotClass && (
        <span
          className={`size-1.5 rounded-full ${config.dotClass}`}
          aria-hidden="true"
        />
      )}
      {config.label}
    </span>
  );
}
