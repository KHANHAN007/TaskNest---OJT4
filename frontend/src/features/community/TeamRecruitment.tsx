import { useComposerField, useComposerStatus } from './composer.state';
import { ComposerEntry } from './ComposerDialog';
import { useState, type FormEvent } from 'react';
import { Button } from '../../shared/ui/Button';
import { TextField } from '../../shared/ui/TextField';
import {
  communityRequest,
  communityQueryId,
  dateLabel,
  errorMessage,
  inputClass,
  panelClass,
  useCommunityResource,
} from './community.api';
import { Pagination } from './CommunityPagination';

type Page<T> = { items: T[]; total: number };
type ApplicationSummary = { id: number; status: string; version: number };
type Opening = {
  id: number;
  team_id: number;
  team_name: string;
  title: string;
  description: string;
  skills: string;
  work_mode: string;
  weekly_hours: number;
  slots: number;
  filled_slots: number;
  closes_on: string;
  status: string;
  version: number;
  isMember: boolean;
  myApplication?: ApplicationSummary | null;
};
type Application = ApplicationSummary & {
  opening_id: number;
  user_id: string;
  display_name: string;
  introduction: string;
  skills: string;
  weekly_hours: number;
  feedback: string | null;
  created_at: string;
  reviewed_at: string | null;
  team_id?: number;
  team_name?: string;
  title?: string;
  opening_status?: string;
  closes_on?: string;
};
const modes: Record<string, string> = {
  REMOTE: 'Từ xa',
  HYBRID: 'Kết hợp',
  ONSITE: 'Tại văn phòng',
};
const statuses: Record<string, string> = {
  OPEN: 'Đang tuyển',
  PAUSED: 'Tạm dừng',
  CLOSED: 'Đã đóng',
  PENDING: 'Chờ đội phản hồi',
  ACCEPTED: 'Đã nhận vào đội',
  REJECTED: 'Chưa phù hợp',
  WITHDRAWN: 'Đã rút đơn',
};
const basePath = (opening: Opening | Application) =>
  `community/teams/${opening.team_id}/openings/${'opening_id' in opening ? opening.opening_id : opening.id}`;

function ResourceError({
  message,
  reload,
}: {
  message: string;
  reload: () => Promise<void>;
}) {
  return (
    <div role="alert" className={panelClass}>
      <p className="mb-3 text-danger">{message}</p>
      <Button onClick={() => void reload()}>Thử lại</Button>
    </div>
  );
}

export function RecruitmentBoard({
  team,
  owner = false,
  onJoined,
}: {
  team?: string;
  owner?: boolean;
  onJoined?: () => Promise<void>;
}) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const resource = useCommunityResource<Page<Opening>>(
    team
      ? `community/teams/${team}/openings?page=${page}${communityQueryId('opening') ? '&openingId=' + communityQueryId('opening') : ''}`
      : `community/openings?search=${encodeURIComponent(query)}&page=${page}`,
  );
  if (resource.error)
    return <ResourceError message={resource.error} reload={resource.reload} />;
  return (
    <section className="space-y-4">
      {team && communityQueryId('opening') && (
        <a
          href={'/teams/' + team}
          className="text-sm font-semibold text-accent"
        >
          Xem tất cả vị trí của đội →
        </a>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">
            {team ? 'Vị trí đang tuyển' : 'Tìm cơ hội tham gia đội'}
          </h2>
          <p className="mt-2 text-sm text-muted">
            Tìm đội phù hợp với chuyên môn và thời gian bạn có thể tham gia.
          </p>
        </div>
        {owner && team && resource.user && (
          <ComposerEntry
            user={resource.user}
            scope={`team:${team}:opening:new`}
            title="Đăng tin tuyển thành viên"
            submitLabel="Đăng vị trí tuyển dụng"
          >
            <OpeningForm
              team={team}
              user={resource.user}
              onSaved={async () => {
                setPage(0);
                await resource.reload();
              }}
            />
          </ComposerEntry>
        )}
      </div>
      {!team && (
        <form
          className="flex gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setQuery(search);
            setPage(0);
          }}
        >
          <input
            className={inputClass}
            aria-label="Tìm vị trí, kỹ năng hoặc đội"
            placeholder="Vị trí, kỹ năng hoặc tên đội…"
            maxLength={100}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Button type="submit">Tìm cơ hội</Button>
        </form>
      )}
      {!resource.data ? (
        <p role="status">Đang tải tin tuyển dụng…</p>
      ) : (
        <>
          {!resource.data.items.length && (
            <p className={panelClass + ' text-sm text-muted'}>
              Chưa có vị trí phù hợp đang nhận ứng tuyển.
            </p>
          )}
          {resource.data.items.map((opening) => (
            <OpeningCard
              key={opening.id}
              opening={opening}
              owner={owner}
              user={resource.user}
              onChanged={resource.reload}
              onJoined={onJoined}
            />
          ))}
          <Pagination
            page={page}
            total={resource.data.total}
            size={12}
            onChange={setPage}
          />
        </>
      )}
    </section>
  );
}

function OpeningForm({
  team,
  user,
  onSaved,
}: {
  team: string;
  user: string;
  onSaved: () => Promise<void>;
}) {
  const [title, setTitle] = useComposerField('title', '');
  const [description, setDescription] = useComposerField('description', '');
  const [skills, setSkills] = useComposerField('skills', '');
  const [mode, setMode] = useComposerField('mode', 'REMOTE');
  const [hours, setHours] = useComposerField('hours', '20');
  const [slots, setSlots] = useComposerField('slots', '1');
  const [closesOn, setClosesOn] = useComposerField('closesOn', '');
  const [requestId] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const composer = useComposerStatus(busy, error);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await communityRequest(
        `community/teams/${team}/openings`,
        user,
        {
          title,
          description,
          skills,
          workMode: mode,
          weeklyHours: Number(hours),
          slots: Number(slots),
          closesOn,
          requestId,
        },
        'POST',
      );
      composer?.complete();
      await onSaved();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      id={composer?.formId}
      className={(composer ? '' : panelClass) + ' space-y-4'}
      onSubmit={(event) => void submit(event)}
    >
      <fieldset disabled={busy} className="space-y-4">
        <legend className="mb-3 font-semibold">
          Thông tin vị trí cần tuyển
        </legend>
        <TextField
          label="Vị trí cần tuyển"
          required
          minLength={3}
          maxLength={100}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <label className="block text-sm font-medium">
          Công việc và cách hợp tác
          <textarea
            className={inputClass}
            required
            minLength={20}
            maxLength={3000}
            rows={5}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        <TextField
          label="Kỹ năng cần có"
          required
          maxLength={300}
          value={skills}
          onChange={(event) => setSkills(event.target.value)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Hình thức làm việc
            <select
              className={inputClass}
              value={mode}
              onChange={(event) => setMode(event.target.value)}
            >
              {Object.entries(modes).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <TextField
            label="Số giờ dự kiến mỗi tuần"
            type="number"
            required
            min={1}
            max={80}
            value={hours}
            onChange={(event) => setHours(event.target.value)}
          />
          <TextField
            label="Số thành viên cần tuyển"
            type="number"
            required
            min={1}
            max={20}
            value={slots}
            onChange={(event) => setSlots(event.target.value)}
          />
          <TextField
            label="Ngày hết hạn nhận hồ sơ"
            type="date"
            required
            min={new Date().toISOString().slice(0, 10)}
            value={closesOn}
            onChange={(event) => setClosesOn(event.target.value)}
          />
        </div>
        <p className="text-sm text-muted">
          Kiểm tra kỹ nội dung trước khi đăng. Nội dung được giữ nguyên để ứng
          viên và đội có cùng thông tin; nếu yêu cầu thay đổi, đóng tin này và
          đăng vị trí mới.
        </p>
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        {!composer && (
          <Button type="submit" loading={busy}>
            Đăng vị trí tuyển dụng
          </Button>
        )}
      </fieldset>
    </form>
  );
}

function OpeningCard({
  opening,
  owner,
  user,
  onChanged,
  onJoined,
}: {
  opening: Opening;
  owner: boolean;
  user?: string;
  onChanged: () => Promise<void>;
  onJoined?: () => Promise<void>;
}) {
  const [viewing, setViewing] = useState(
    () =>
      communityQueryId('opening') === String(opening.id) &&
      communityQueryId('application') !== null,
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const full = opening.filled_slots >= opening.slots;
  const expired = opening.closes_on < new Date().toISOString().slice(0, 10);
  const available = opening.status === 'OPEN' && !full && !expired;
  async function status(status: string) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await communityRequest(
        basePath(opening) + '/status',
        user,
        { status, version: opening.version },
        'PUT',
      );
      await onChanged();
      setMessage('Đã cập nhật trạng thái tin tuyển dụng.');
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className={panelClass + ' min-w-0 space-y-4'}>
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h3 className="break-words text-xl font-semibold">{opening.title}</h3>
          <a
            className="mt-1 inline-block text-sm text-accent"
            href={'/teams/' + opening.team_id}
          >
            {opening.team_name}
          </a>
        </div>
        <p className="text-sm text-accent">
          {expired
            ? 'Đã hết hạn'
            : full
              ? 'Đã tuyển đủ'
              : statuses[opening.status]}
        </p>
      </div>
      <p className="whitespace-pre-wrap break-words text-sm">
        {opening.description}
      </p>
      <p className="break-words text-sm text-accent">{opening.skills}</p>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <span>
          {modes[opening.work_mode]} · {opening.weekly_hours} giờ/tuần
        </span>
        <span>
          Đã tuyển {opening.filled_slots}/{opening.slots} người
        </span>
        <span>Nhận hồ sơ đến {dateLabel(opening.closes_on)}</span>
      </div>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
      {owner ? (
        <div className="flex flex-wrap gap-2">
          <Button
            kind="secondary"
            onClick={() => setViewing((value) => !value)}
          >
            {viewing ? 'Ẩn đơn ứng tuyển' : 'Xem đơn ứng tuyển'}
          </Button>
          {opening.status !== 'CLOSED' && (
            <>
              <Button
                kind="ghost"
                disabled={busy || expired}
                onClick={() =>
                  void status(opening.status === 'OPEN' ? 'PAUSED' : 'OPEN')
                }
              >
                {opening.status === 'OPEN'
                  ? 'Tạm dừng nhận hồ sơ'
                  : 'Mở lại nhận hồ sơ'}
              </Button>
              <Button
                kind="ghost"
                disabled={busy}
                onClick={() => void status('CLOSED')}
              >
                Đóng tin tuyển dụng
              </Button>
            </>
          )}
        </div>
      ) : opening.myApplication ? (
        <p className="text-sm font-semibold">
          Đơn của bạn · {statuses[opening.myApplication.status]} ·{' '}
          <a className="text-accent" href="/teams?view=applications">
            Xem đơn và phản hồi
          </a>
        </p>
      ) : opening.isMember ? (
        <p className="text-sm text-muted">Bạn đang là thành viên đội này.</p>
      ) : (
        available &&
        (user ? (
          <ComposerEntry
            user={user}
            scope={`opening:${opening.id}:application`}
            title="Ứng tuyển vị trí này"
            submitLabel="Gửi đơn ứng tuyển"
          >
            <ApplicationForm
              opening={opening}
              user={user}
              onSaved={onChanged}
            />
          </ComposerEntry>
        ) : (
          <a
            className="text-sm font-semibold text-accent"
            href={
              '/login?returnTo=' +
              encodeURIComponent('/teams/' + opening.team_id)
            }
          >
            Đăng nhập để ứng tuyển
          </a>
        ))
      )}
      {viewing && owner && user && (
        <Applications
          opening={opening}
          user={user}
          onChanged={async () => {
            await onChanged();
            await onJoined?.();
          }}
        />
      )}
    </article>
  );
}

function ApplicationForm({
  opening,
  user,
  onSaved,
}: {
  opening: Opening;
  user: string;
  onSaved: () => Promise<void>;
}) {
  const [introduction, setIntroduction] = useComposerField('introduction', '');
  const [skills, setSkills] = useComposerField('skills', '');
  const [hours, setHours] = useComposerField(
    'hours',
    String(opening.weekly_hours),
  );
  const [consent, setConsent] = useComposerField('consent', false, false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const composer = useComposerStatus(busy, error);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await communityRequest(
        basePath(opening) + '/applications',
        user,
        { introduction, skills, weeklyHours: Number(hours), consent },
        'POST',
      );
      composer?.complete();
      await onSaved();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      id={composer?.formId}
      className={composer ? 'space-y-4' : 'space-y-4 border-t border-line pt-4'}
      onSubmit={(event) => void submit(event)}
    >
      <fieldset disabled={busy} className="space-y-4">
        <legend className="mb-3 font-semibold">
          Ứng tuyển vào {opening.title}
        </legend>
        <label className="block text-sm font-medium">
          Kinh nghiệm và lý do phù hợp
          <textarea
            className={inputClass}
            required
            minLength={20}
            maxLength={2000}
            rows={4}
            value={introduction}
            onChange={(event) => setIntroduction(event.target.value)}
          />
        </label>
        <TextField
          label="Kỹ năng của bạn"
          required
          maxLength={300}
          value={skills}
          onChange={(event) => setSkills(event.target.value)}
        />
        <TextField
          label="Số giờ bạn có thể tham gia mỗi tuần"
          type="number"
          required
          min={1}
          max={80}
          value={hours}
          onChange={(event) => setHours(event.target.value)}
        />
        <label className="flex items-start gap-2 text-sm">
          <input
            className="mt-1"
            type="checkbox"
            required
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
          <span>
            Tôi đồng ý gửi thông tin trên cho chủ đội và tham gia đội nếu được
            nhận. Khi tham gia, tên tôi sẽ công khai trên hồ sơ đội.
          </span>
        </label>
        <p className="text-xs text-muted">
          Đơn chỉ bạn và chủ đội xem được. Mỗi vị trí nhận một đơn của bạn; bạn
          có thể rút trước khi đội duyệt.
        </p>
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        {!composer && (
          <Button type="submit" loading={busy}>
            Gửi đơn ứng tuyển
          </Button>
        )}
      </fieldset>
    </form>
  );
}

function Applications({
  opening,
  user,
  onChanged,
}: {
  opening: Opening;
  user: string;
  onChanged: () => Promise<void>;
}) {
  const [page, setPage] = useState(0);
  const resource = useCommunityResource<Page<Application>>(
    basePath(opening) +
      '/applications?page=' +
      page +
      (communityQueryId('application')
        ? '&applicationId=' + communityQueryId('application')
        : ''),
  );
  if (resource.error)
    return <ResourceError message={resource.error} reload={resource.reload} />;
  return (
    <section className="space-y-4 border-t border-line pt-4">
      <div className="flex flex-wrap justify-between gap-3">
        <h4 className="font-semibold">Hồ sơ ứng tuyển · Chỉ chủ đội xem</h4>
        <Button kind="ghost" size="sm" onClick={() => void resource.reload()}>
          Tải lại hồ sơ
        </Button>
      </div>
      {!resource.data ? (
        <p role="status">Đang tải hồ sơ…</p>
      ) : (
        <>
          {!resource.data.items.length && (
            <p className="text-sm text-muted">Chưa có ứng viên gửi hồ sơ.</p>
          )}
          {resource.data.items.map((application) => (
            <ApplicationReview
              key={application.id}
              opening={opening}
              application={application}
              user={user}
              onChanged={async () => {
                await resource.reload();
                await onChanged();
              }}
            />
          ))}
          <Pagination
            page={page}
            total={resource.data.total}
            size={12}
            onChange={setPage}
          />
        </>
      )}
    </section>
  );
}

function ApplicationReview({
  opening,
  application,
  user,
  onChanged,
}: {
  opening: Opening;
  application: Application;
  user: string;
  onChanged: () => Promise<void>;
}) {
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function review(accepted: boolean) {
    if (busy) return;
    if (!accepted && !feedback.trim()) {
      setMessage('Ghi lý do để ứng viên biết phần chưa phù hợp.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await communityRequest(
        basePath(opening) + `/applications/${application.id}/review`,
        user,
        { accepted, feedback, version: application.version },
        'PUT',
      );
      await onChanged();
      setMessage(
        accepted
          ? 'Đã nhận ứng viên vào đội.'
          : 'Đã gửi phản hồi cho ứng viên.',
      );
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  const canAccept =
    opening.status === 'OPEN' &&
    opening.filled_slots < opening.slots &&
    opening.closes_on >= new Date().toISOString().slice(0, 10);
  return (
    <div className="space-y-3 rounded-xl border border-line p-4">
      <div className="flex flex-wrap justify-between gap-2">
        <h5 className="font-semibold">{application.display_name}</h5>
        <span className="text-xs text-accent">
          {statuses[application.status]}
        </span>
      </div>
      <p className="text-xs text-muted">
        Gửi ngày {dateLabel(application.created_at)} ·{' '}
        {application.weekly_hours} giờ/tuần
      </p>
      <p className="whitespace-pre-wrap break-words text-sm">
        {application.introduction}
      </p>
      <p className="break-words text-sm text-accent">{application.skills}</p>
      {application.status === 'PENDING' && (
        <>
          <label className="block text-sm">
            Phản hồi cho ứng viên
            <textarea
              className={inputClass}
              maxLength={1000}
              rows={3}
              value={feedback}
              onChange={(event) => setFeedback(event.target.value)}
            />
          </label>
          <p className="text-xs text-muted">
            Nhận ứng viên sẽ thêm họ vào đội. Quyền truy cập dự án được quản lý
            riêng trong từng dự án.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={busy || !canAccept}
              onClick={() => void review(true)}
            >
              Nhận vào đội
            </Button>
            <Button
              kind="secondary"
              disabled={busy}
              onClick={() => void review(false)}
            >
              Chưa phù hợp
            </Button>
          </div>
        </>
      )}
      {application.feedback && (
        <p className="whitespace-pre-wrap break-words text-sm">
          Phản hồi · {application.feedback}
        </p>
      )}
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </div>
  );
}

export function MyApplications() {
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const resource = useCommunityResource<Page<Application>>(
    'community/applications/mine?page=' +
      page +
      (communityQueryId('application')
        ? '&applicationId=' + communityQueryId('application')
        : ''),
  );
  async function withdraw(application: Application) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await communityRequest(
        basePath(application) + `/applications/${application.id}/withdraw`,
        resource.user,
        { version: application.version },
        'PUT',
      );
      await resource.reload();
      setMessage('Đã rút đơn ứng tuyển.');
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  if (!resource.user)
    return (
      <p className={panelClass}>Đăng nhập để xem đơn ứng tuyển của bạn.</p>
    );
  if (resource.error)
    return <ResourceError message={resource.error} reload={resource.reload} />;
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap justify-between gap-3">
        {communityQueryId('application') && (
          <a
            href="/teams?view=applications"
            className="text-sm font-semibold text-accent"
          >
            Xem tất cả đơn ứng tuyển →
          </a>
        )}
        <h2 className="text-2xl font-bold">Đơn ứng tuyển của tôi</h2>
        <Button kind="ghost" onClick={() => void resource.reload()}>
          Cập nhật kết quả
        </Button>
      </div>
      {message && <p role="status">{message}</p>}
      {!resource.data ? (
        <p role="status">Đang tải đơn ứng tuyển…</p>
      ) : (
        <>
          {!resource.data.items.length && (
            <p className={panelClass}>
              Bạn chưa gửi đơn ứng tuyển. Khám phá các vị trí để tìm đội phù
              hợp.
            </p>
          )}
          {resource.data.items.map((application) => (
            <article key={application.id} className={panelClass + ' space-y-3'}>
              <div className="flex flex-wrap justify-between gap-2">
                <h3 className="break-words text-lg font-semibold">
                  {application.title}
                </h3>
                <span className="text-sm text-accent">
                  {statuses[application.status]}
                </span>
              </div>
              <a
                className="text-sm text-accent"
                href={'/teams/' + application.team_id}
              >
                {application.team_name}
              </a>
              <p className="text-xs text-muted">
                Đã gửi {dateLabel(application.created_at)} ·{' '}
                {statuses[application.opening_status ?? '']} · Hạn nhận hồ sơ{' '}
                {dateLabel(application.closes_on ?? '')}
              </p>
              <p className="whitespace-pre-wrap break-words text-sm">
                {application.introduction}
              </p>
              {application.feedback && (
                <p className="whitespace-pre-wrap break-words rounded-xl bg-panel p-3 text-sm">
                  Phản hồi từ đội · {application.feedback}
                </p>
              )}
              {application.status === 'ACCEPTED' && (
                <p className="text-sm text-success">
                  Bạn đã tham gia đội. Mở hồ sơ đội để xem danh sách thành viên.
                </p>
              )}
              {application.status === 'PENDING' && (
                <Button
                  kind="secondary"
                  disabled={busy}
                  onClick={() => void withdraw(application)}
                >
                  Rút đơn ứng tuyển
                </Button>
              )}
            </article>
          ))}
          <Pagination
            page={page}
            total={resource.data.total}
            size={12}
            onChange={setPage}
          />
        </>
      )}
    </section>
  );
}
