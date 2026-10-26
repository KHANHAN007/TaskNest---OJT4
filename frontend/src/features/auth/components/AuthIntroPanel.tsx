export function AuthIntroPanel() {
  return (
    <aside className="relative isolate hidden flex-col overflow-hidden bg-panel px-12 py-10 text-ink lg:flex xl:px-16">
          <div aria-hidden="true" className="pointer-events-none absolute -left-52 top-24 -z-10 size-[550px] rounded-full border border-accent/15" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-48 -z-10 size-[360px] rounded-full border border-accent/15" />
          <a href="/" className="flex w-fit items-center gap-3 text-xl font-semibold tracking-tight"><span className="flex size-9 items-center justify-center rounded-xl bg-accent text-on-accent text-lg font-bold">T</span>TaskNest</a>
          <div className="my-auto max-w-md py-16">
            <p className="mb-6 text-xs font-medium uppercase tracking-[0.24em] text-accent">Không gian làm việc của nhóm</p>
            <h1 className="text-4xl font-semibold leading-[1.2] tracking-tight xl:text-5xl">Cùng một mục tiêu.<br /><span className="text-accent">Cùng một nơi làm việc.</span></h1>
            <p className="mt-6 max-w-sm text-base leading-7 text-muted">Từ ý tưởng đầu tiên đến công việc hoàn thành, kết nối nhóm của bạn trên TaskNest.</p>
            <div className="mt-10 rotate-[-2deg] rounded-2xl border border-line bg-surface p-5 shadow-2xl">
              <div className="flex items-center justify-between text-xs text-accent"><span>Dự án của nhóm</span><span className="rounded-full bg-success-soft px-2.5 py-1 text-success">Đang tiến triển</span></div>
              <p className="mt-5 text-lg font-semibold">Từng bước đến đích</p>
              <ul className="mt-5 space-y-3 text-sm text-ink">
                {['Phân công rõ ràng', 'Theo dõi tiến độ trực quan', 'Cập nhật cùng nhau'].map((item) => <li key={item} className="flex items-center gap-3"><span aria-hidden="true" className="flex size-5 items-center justify-center rounded-md bg-tint text-accent">✓</span>{item}</li>)}
              </ul>
            </div>
          </div>
          <p className="text-xs text-muted">TaskNest · Quản lý công việc và dự án</p>
        </aside>
  );
}
