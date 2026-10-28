import { useState } from 'react';
import { useProjects } from '../../projects';
import { CreateTaskModal } from '../components/modals/CreateTaskModal';
export function NewTaskPage() {
  const projects = useProjects().filter(
    (project) => project.status === 'ACTIVE',
  );
  const [projectId, setProjectId] = useState('');
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const project = projects.find((project) => project.id === projectId);
  return (
    <main className="space-y-5">
      <h1 className="text-3xl font-bold">Tạo nhiệm vụ</h1>
      <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
        {projects.length ? (
          <>
            <label
              htmlFor="new-task-project"
              className="block text-sm font-semibold"
            >
              Chọn dự án
            </label>
            <select
              id="new-task-project"
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
              className="w-full rounded-xl border border-line bg-field p-3 text-sm"
            >
              <option value="">Chọn dự án đang hoạt động</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <button
              disabled={!project}
              onClick={() => setOpen(true)}
              className="rounded-xl bg-accent px-4 py-2 text-on-accent disabled:opacity-50"
            >
              Nhập thông tin nhiệm vụ
            </button>
          </>
        ) : (
          <p className="text-muted">
            Bạn cần tạo hoặc tham gia dự án đang hoạt động trước.
          </p>
        )}
        {message && (
          <p role="status" className="text-success">
            {message}
          </p>
        )}
      </section>
      {project && (
        <CreateTaskModal
          projectId={project.id}
          role={project.role}
          open={open}
          onClose={() => setOpen(false)}
          onCreated={() =>
            setMessage(
              'Đã tạo nhiệm vụ. Xem trong Công việc của tôi hoặc dự án.',
            )
          }
        />
      )}
    </main>
  );
}
