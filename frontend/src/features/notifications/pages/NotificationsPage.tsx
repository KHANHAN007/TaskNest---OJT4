import type { useInbox } from '../hooks/useInbox';
export function NotificationsPage({
  inbox,
}: {
  inbox: ReturnType<typeof useInbox>;
}) {
  return (
    <main className="space-y-5">
      <header>
        <p className="text-xs font-bold text-accent">TÀI KHOẢN</p>
        <h1 className="mt-2 text-3xl font-bold">Thông báo</h1>
        <p className="mt-2 text-sm text-muted">
          Lời mời và cập nhật gửi đến tài khoản của bạn.
        </p>
      </header>
      {inbox.error && (
        <div
          role="alert"
          className="rounded-xl border border-danger p-4 text-sm text-danger"
        >
          {inbox.error}
          <button
            className="ml-3 font-semibold"
            onClick={() => {
              void inbox.refresh();
            }}
          >
            Thử lại
          </button>
        </div>
      )}
      {!inbox.data && !inbox.error && (
        <p role="status">Đang tải thông báo...</p>
      )}
      {inbox.data && (
        <>
          <p className="text-sm text-muted">
            {inbox.data.total} thông báo · {inbox.data.unreadCount} chưa đọc
          </p>
          <section className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {inbox.data.items.length ? (
              inbox.data.items.map((item) => (
                <article
                  key={item.id}
                  className={`p-5 ${!item.readAt ? 'bg-tint/30' : ''}`}
                >
                  <h2 className="font-semibold">{item.title}</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-muted">
                    {item.body}
                  </p>
                  <p className="mt-3 text-xs text-muted">
                    {new Date(item.createdAt).toLocaleString('vi-VN', {
                      timeZone: 'Asia/Ho_Chi_Minh',
                    })}
                  </p>
                  <div className="mt-3 flex gap-4 text-sm">
                    {!item.readAt && (
                      <button
                        className="text-accent"
                        onClick={() => {
                          void inbox.read(item.id);
                        }}
                      >
                        Đánh dấu đã đọc
                      </button>
                    )}
                    {item.taskId && (
                      <a className="text-accent" href={`/tasks/${item.taskId}`}>
                        Xem nhiệm vụ →
                      </a>
                    )}
                    {!item.taskId && item.projectId && (
                      <a
                        className="text-accent"
                        href={item.eventType === 'work.project-invitation.created' ? '/invitations?tab=invitations' : ['work.member_removed','work.join_request_rejected'].includes(item.eventType??'') ? '/invitations?tab=requests' : `/projects/${item.projectId}`}
                      >
                        {item.eventType === 'work.project-invitation.created' ? 'Xem lời mời →' : 'Xem dự án →'}
                      </a>
                    )}
                  </div>
                </article>
              ))
            ) : (
              <p className="p-10 text-center text-sm text-muted">
                Bạn chưa có thông báo nào.
              </p>
            )}
          </section>
          <div className="flex flex-wrap gap-4 text-sm"><label>Số kết quả mỗi trang <select value={inbox.size} onChange={e=>inbox.setSize(Number(e.target.value))} className="rounded border border-line bg-field p-1">{[10,20,50].map(size=><option key={size} value={size}>{size}</option>)}</select></label>
            <button
              disabled={inbox.page === 0}
              onClick={() => inbox.setPage(inbox.page - 1)}
              className="disabled:opacity-40"
            >
              Trang trước
            </button>
            <span>Trang {inbox.page + 1}</span>
            <button
              disabled={(inbox.page + 1) * inbox.size >= inbox.data.total}
              onClick={() => inbox.setPage(inbox.page + 1)}
              className="disabled:opacity-40"
            >
              Trang sau
            </button>
          </div>
        </>
      )}
    </main>
  );
}
