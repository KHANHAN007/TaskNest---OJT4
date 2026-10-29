import { useState } from 'react';
import { useWorkspace } from '../../workspace';
import { formatDuration } from '../model/timer';
export function MyTimePage({ now }: { now: number }) {
  const { data } = useWorkspace();
  const [page, setPage] = useState(0);
  const entries = data?.timeEntries ?? [];
  const total = entries.reduce(
    (sum, entry) =>
      sum +
      Math.max(
        0,
        Date.parse(entry.endedAt ?? new Date(now).toISOString()) -
          Date.parse(entry.startedAt),
      ),
    0,
  );
  return (
    <main className="space-y-5">
      <header>
        <p className="text-xs font-bold text-accent">KHÔNG GIAN CÁ NHÂN</p>
        <h1 className="mt-2 text-3xl font-bold">Giờ làm của tôi</h1>
        <p className="mt-2 text-sm text-muted">
          Các phiên ghi giờ đã được lưu trên hệ thống.
        </p>
      </header>
      <section className="rounded-2xl border border-line bg-surface p-5">
        <span className="text-sm text-muted">Tổng thời gian</span>
        <strong className="mt-2 block text-3xl tabular-nums">
          {formatDuration(total / 1000)}
        </strong>
      </section>
      {entries.length ? (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="p-4">Nhiệm vụ / Dự án</th>
                <th>Bắt đầu</th>
                <th>Kết thúc</th>
                <th>Thời lượng</th>
              </tr>
            </thead>
            <tbody>
              {entries.slice(page * 20, page * 20 + 20).map((entry) => (
                <tr key={entry.id} className="border-b border-line">
                  <td className="p-4">
                    <a
                      className="font-semibold text-accent"
                      href={`/tasks/${entry.taskId}`}
                    >
                      {entry.taskTitle}
                    </a>
                    <p className="mt-1 text-xs text-muted">
                      {entry.projectName}
                    </p>
                  </td>
                  <td>
                    {new Date(entry.startedAt).toLocaleString('vi-VN', {
                      timeZone: 'Asia/Ho_Chi_Minh',
                    })}
                  </td>
                  <td>
                    {entry.endedAt
                      ? new Date(entry.endedAt).toLocaleString('vi-VN', {
                          timeZone: 'Asia/Ho_Chi_Minh',
                        })
                      : 'Đang ghi giờ'}
                  </td>
                  <td>
                    {formatDuration(
                      (Date.parse(
                        entry.endedAt ?? new Date(now).toISOString(),
                      ) -
                        Date.parse(entry.startedAt)) /
                        1000,
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">
          Bạn chưa có phiên ghi giờ nào. Mở nhiệm vụ được giao đang thực hiện để
          bắt đầu.
        </p>
      )}
      <div className="flex items-center gap-4 text-sm">
        <button
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
          className="disabled:opacity-40"
        >
          Trang trước
        </button>
        <span>
          {entries.length} phiên · Trang {page + 1}
        </span>
        <button
          disabled={(page + 1) * 20 >= entries.length}
          onClick={() => setPage(page + 1)}
          className="disabled:opacity-40"
        >
          Trang sau
        </button>
      </div>
    </main>
  );
}
