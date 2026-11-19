import { DraftButton } from './DraftButton';
import { requestDraftStorageKey } from './draftStorage';
import { useComposerField, useComposerStatus } from './composer.state';
import { ComposerEntry } from './ComposerDialog';
import { ProposalDiscussion } from './ProposalDiscussion';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ComponentProps,
} from 'react';
import { Modal } from '../../shared/ui/Modal';
import { useSession } from '../auth';
import { UserAvatar } from '../profile/components/UserAvatar';
import { Button } from '../../shared/ui/Button';
import { TextField } from '../../shared/ui/TextField';
import { navigateTo } from '../../app/router/location';
import {
  communityRequest,
  communityQueryId,
  errorMessage,
  inputClass,
  panelClass,
  dateLabel,
  useCommunityResource,
  type MyTeams,
} from './community.api';
import {
  readRequestDraft,
  saveRequestDraft,
  clearRequestDraft,
} from './requestDraft';
import { Pagination } from './CommunityPagination';
import {
  budgetLabel,
  money,
  requestStatuses,
  proposalStatuses,
  type CustomerRequest,
  type Proposal,
  type MarketplacePageResult,
} from './marketplace.api';

export function MarketplacePage({ pathname }: { pathname: string }) {
  const id = pathname.match(/^\/requests\/([1-9]\d*)$/)?.[1];
  return id ? <RequestDetails id={id} /> : <RequestDirectory />;
}
function RequestDirectory() {
  const [view] = useState(
    new URLSearchParams(window.location.search).get('view') === 'mine'
      ? 'mine'
      : 'all',
  );
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [creating, setCreating] = useState(false);
  const [draftNotice, setDraftNotice] = useState('');
  const resource = useCommunityResource<MarketplacePageResult<CustomerRequest>>(
    `community/${view === 'mine' ? 'my-requests' : 'requests'}?search=${encodeURIComponent(query)}&page=${page}`,
  );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Kết nối dự án với đội phù hợp</h1>
          <p className="mt-2 text-muted">
            Khách hàng chia sẻ nhu cầu, đội phát triển đề xuất cách thực hiện.
          </p>
        </div>
        {resource.user ? (
          <DraftButton
            storageKey={requestDraftStorageKey(resource.user)}
            aria-haspopup="dialog"
            onClick={() => {
              setDraftNotice('');
              setCreating(true);
            }}
          >
            Đăng yêu cầu dự án
          </DraftButton>
        ) : (
          <a
            className="rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-on-accent"
            href="/login?returnTo=/requests"
          >
            Đăng nhập để đăng yêu cầu
          </a>
        )}
      </div>
      {creating && resource.user && (
        <RequestComposer
          user={resource.user}
          onClose={() => setCreating(false)}
          onDraftSaved={() => {
            setCreating(false);
            setDraftNotice(
              'Đã lưu bản nháp trên thiết bị này. Bấm Đăng yêu cầu dự án để tiếp tục soạn.',
            );
          }}
          onSaved={(id) => navigateTo('/requests/' + id)}
        />
      )}
      {draftNotice && (
        <p role="status" className="text-sm text-muted">
          {draftNotice}
        </p>
      )}
      {resource.user && (
        <div className="flex flex-wrap gap-2">
          <Button
            kind={view === 'all' ? 'primary' : 'secondary'}
            onClick={() => {
              navigateTo('/requests');
              setPage(0);
            }}
          >
            Tìm dự án
          </Button>
          <Button
            kind={view === 'mine' ? 'primary' : 'secondary'}
            onClick={() => {
              navigateTo('/requests?view=mine');
              setPage(0);
            }}
          >
            Yêu cầu của tôi
          </Button>
        </div>
      )}
      <form
        className="flex items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(search);
          setPage(0);
        }}
      >
        <div className="min-w-0 flex-1">
          <TextField
            label="Tìm theo tên yêu cầu hoặc kỹ năng"
            maxLength={100}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Website, React, ứng dụng đặt lịch…"
          />
        </div>
        <Button type="submit">Tìm kiếm</Button>
      </form>
      {resource.error ? (
        <LoadError error={resource.error} reload={resource.reload} />
      ) : !resource.data ? (
        <p role="status">Đang tải yêu cầu dự án…</p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {resource.data.items.map((request) => (
              <a
                href={'/requests/' + request.id}
                key={request.id}
                className={
                  panelClass + ' min-w-0 space-y-3 hover:border-accent'
                }
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-xs text-accent">
                    {requestStatuses[request.status]}
                  </span>
                  <span className="text-xs text-muted">
                    {dateLabel(request.updated_at)}
                  </span>
                </div>
                <h2 className="break-words text-xl font-semibold">
                  {request.title}
                </h2>
                <p className="line-clamp-3 break-words text-sm leading-6 text-muted">
                  {request.description}
                </p>
                <p className="text-sm font-semibold">{budgetLabel(request)}</p>
                <p className="break-words text-sm text-accent">
                  {request.skills || 'Đội tư vấn công nghệ phù hợp'}
                </p>
                <p className="text-xs text-muted">
                  Bàn giao mong muốn {dateLabel(request.desired_delivery)} ·{' '}
                  {request.proposal_count} đề xuất
                </p>
              </a>
            ))}
          </div>
          {!resource.data.items.length && (
            <p className={panelClass + ' text-muted'}>
              {view === 'mine'
                ? 'Bạn chưa có yêu cầu dự án. Tạo một bản nháp để bắt đầu.'
                : 'Chưa có yêu cầu phù hợp. Thử tìm kiếm với kỹ năng khác.'}
            </p>
          )}
          <Pagination
            page={page}
            total={resource.data.total}
            size={12}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}
type ComposerState = { busy: boolean; dirty: boolean; error: string };
function RequestComposer({
  user,
  onClose,
  onSaved,
  onDraftSaved,
}: {
  user: string;
  onDraftSaved: () => void;
  onClose: () => void;
  onSaved: (id: number) => void;
}) {
  const session = useSession();
  const formId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<ComposerState>({
    busy: false,
    dirty: false,
    error: '',
  });
  const [confirmClose, setConfirmClose] = useState(false);
  const [discardError, setDiscardError] = useState('');
  const name =
    session.status === 'authenticated' ? session.user.fullName : 'Bạn';
  useEffect(() => {
    if (!state.dirty && !state.busy) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state.dirty, state.busy]);
  useEffect(() => {
    if (confirmClose) confirmRef.current?.querySelector('button')?.focus();
  }, [confirmClose]);
  function close() {
    if (state.busy) return;
    if (state.dirty) setConfirmClose(true);
    else onClose();
  }
  return (
    <Modal
      open
      onClose={close}
      title="Đăng yêu cầu dự án"
      maxWidth="xl"
      scrollBody
      footer={
        !confirmClose && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              Các đội có thể xem và gửi đề xuất sau khi bạn đăng.
            </p>
            <Button type="submit" form={formId} loading={state.busy}>
              Đăng yêu cầu
            </Button>
          </div>
        )
      }
    >
      {confirmClose && (
        <div
          className="space-y-4"
          ref={confirmRef}
          role="group"
          aria-label="Lưu bản nháp hoặc hủy bỏ"
        >
          <h3 className="text-lg font-semibold">
            Lưu bản nháp trước khi thoát?
          </h3>
          <p className="text-sm text-muted">
            Bạn có thể lưu để tiếp tục sau trên thiết bị này hoặc hủy bỏ nội
            dung đang soạn.
          </p>
          {(state.error || discardError) && (
            <p role="alert" className="text-sm text-danger">
              {discardError || state.error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              kind="secondary"
              onClick={() => {
                setConfirmClose(false);
                setDiscardError('');
                requestAnimationFrame(() =>
                  contentRef.current
                    ?.querySelector<HTMLElement>('input, textarea, select')
                    ?.focus(),
                );
              }}
            >
              Tiếp tục chỉnh sửa
            </Button>
            <Button
              kind="danger"
              onClick={() => {
                try {
                  clearRequestDraft(user);
                  onClose();
                } catch {
                  setDiscardError('Chưa thể xóa bản nháp. Vui lòng thử lại.');
                }
              }}
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              form={formId}
              name="intent"
              value="draft"
              formNoValidate
              loading={state.busy}
            >
              Lưu bản nháp
            </Button>
          </div>
        </div>
      )}
      <div ref={contentRef} hidden={confirmClose}>
        <div className="mb-5 flex items-center gap-3">
          <UserAvatar userId={user} name={name} />
          <div>
            <p className="font-semibold">{name}</p>
            <p className="text-xs text-muted">
              Chia sẻ nhu cầu và tìm đội phát triển phù hợp
            </p>
          </div>
        </div>
        <RequestForm
          user={user}
          onSaved={onSaved}
          onDraftSaved={onDraftSaved}
          composer
          formId={formId}
          onComposerState={setState}
        />
      </div>
    </Modal>
  );
}
function RequestForm({
  user,
  request,
  onSaved,
  composer = false,
  formId,
  onComposerState,
  onDraftSaved,
}: {
  onDraftSaved?: () => void;
  composer?: boolean;
  formId?: string;
  onComposerState?: (state: ComposerState) => void;
  user: string;
  request?: CustomerRequest;
  onSaved: (id: number) => void;
}) {
  const [draft] = useState(() => (composer ? readRequestDraft(user) : null));
  const [title, setTitle] = useState(request?.title ?? draft?.title ?? '');
  const [description, setDescription] = useState(
    request?.description ?? draft?.description ?? '',
  );
  const [skills, setSkills] = useState(request?.skills ?? draft?.skills ?? '');
  const [minimum, setMinimum] = useState(
    request?.budget_min == null
      ? (draft?.minimum ?? '')
      : String(request.budget_min),
  );
  const [maximum, setMaximum] = useState(
    request?.budget_max == null
      ? (draft?.maximum ?? '')
      : String(request.budget_max),
  );
  const [delivery, setDelivery] = useState(
    request?.desired_delivery ?? draft?.delivery ?? '',
  );
  const [reference, setReference] = useState(
    request?.reference_url ?? draft?.reference ?? '',
  );
  const [publish, setPublish] = useState(request?.status === 'OPEN');
  const [requestId] = useState(() => crypto.randomUUID());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dirty = Boolean(
    title ||
      description ||
      skills ||
      minimum ||
      maximum ||
      delivery ||
      reference,
  );
  useLayoutEffect(() => {
    onComposerState?.({ busy, dirty, error });
  }, [busy, dirty, error, onComposerState]);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (
      composer &&
      submitter instanceof HTMLButtonElement &&
      submitter.value === 'draft'
    ) {
      try {
        saveRequestDraft(user, {
          title,
          description,
          skills,
          minimum,
          maximum,
          delivery,
          reference,
        });
        onDraftSaved?.();
      } catch {
        setError(
          'Không thể lưu bản nháp trên thiết bị này. Hãy tiếp tục chỉnh sửa hoặc thử lại.',
        );
      }
      return;
    }
    setBusy(true);
    setError('');
    try {
      const id = await communityRequest<number>(
        'community/requests' + (request ? '/' + request.id : ''),
        user,
        {
          title,
          description,
          skills,
          budgetMin: minimum === '' ? null : Number(minimum),
          budgetMax: maximum === '' ? null : Number(maximum),
          desiredDelivery: delivery,
          referenceUrl: reference.trim() || null,
          publish: composer || publish,
          requestId,
          version: request?.version,
        },
        request ? 'PUT' : 'POST',
      );
      if (composer) {
        try {
          clearRequestDraft(user);
        } catch {
          /* Publishing succeeded even if local storage is unavailable. */
        }
      }
      onSaved(request?.id ?? id);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      id={formId}
      className={(composer ? '' : panelClass) + ' space-y-4'}
      onSubmit={(event) => void submit(event)}
    >
      <fieldset disabled={busy} className="space-y-4">
        <legend className="sr-only">Thông tin yêu cầu dự án</legend>
        {!composer && (
          <h2 className="text-lg font-semibold">
            {request ? 'Chỉnh sửa yêu cầu' : 'Mô tả sản phẩm bạn muốn xây dựng'}
          </h2>
        )}
        <TextField
          label="Tên yêu cầu"
          required
          minLength={3}
          maxLength={100}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ví dụ: Website đặt lịch cho phòng khám"
        />
        <label className="block text-sm font-medium">
          Mục tiêu và phạm vi mong muốn
          <textarea
            className={inputClass}
            required
            minLength={30}
            maxLength={5000}
            rows={6}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Sản phẩm phục vụ ai? Những chức năng cần có và kết quả bạn mong nhận được là gì?"
          />
        </label>
        <TextField
          label="Kỹ năng hoặc công nghệ mong muốn"
          maxLength={300}
          value={skills}
          onChange={(event) => setSkills(event.target.value)}
          placeholder="Có thể để trống để đội phát triển tư vấn"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Ngân sách tối thiểu (VND)"
            type="number"
            min={0}
            max={999999999999}
            step={1}
            value={minimum}
            onChange={(event) => setMinimum(event.target.value)}
          />
          <TextField
            label="Ngân sách tối đa (VND)"
            type="number"
            min={minimum || 0}
            max={999999999999}
            step={1}
            value={maximum}
            onChange={(event) => setMaximum(event.target.value)}
          />
        </div>
        <p className="text-xs text-muted">
          Có thể để trống ngân sách để trao đổi theo đề xuất của đội.
        </p>
        <TextField
          label="Ngày bàn giao mong muốn"
          type="date"
          required
          value={delivery}
          onChange={(event) => setDelivery(event.target.value)}
        />
        <TextField
          label="Liên kết tài liệu tham khảo"
          type="url"
          maxLength={2048}
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          placeholder="https://..."
        />
        {!composer && (!request || request.status === 'DRAFT') && (
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={publish}
              onChange={(event) => setPublish(event.target.checked)}
              className="mt-1"
            />
            Đăng công khai để các đội xem và gửi đề xuất.
          </label>
        )}
        <p className="text-xs leading-5 text-muted">
          Khi công khai, tên khách hàng, nội dung yêu cầu và liên kết tham khảo
          có thể được mọi người xem. Bản nháp chỉ bạn xem được.
        </p>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        {!composer && (
          <Button type="submit" loading={busy}>
            {request
              ? 'Lưu thay đổi'
              : publish
                ? 'Đăng yêu cầu'
                : 'Lưu bản nháp'}
          </Button>
        )}
      </fieldset>
    </form>
  );
}
function LoadError({
  error,
  reload,
}: {
  error: string;
  reload: () => unknown;
}) {
  return (
    <div className={panelClass} role="alert">
      <p className="mb-3 text-danger">{error}</p>
      <Button onClick={() => void reload()}>Thử lại</Button>
    </div>
  );
}
function RequestDetails({ id }: { id: string }) {
  const resource = useCommunityResource<CustomerRequest>(
    'community/requests/' + id,
  );
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function status(value: string) {
    if (!resource.data) return;
    setBusy(true);
    setMessage('');
    try {
      await communityRequest(
        'community/requests/' + id + '/status',
        resource.user,
        { status: value, version: resource.data.version },
        'PUT',
      );
      await resource.reload();
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  if (resource.error)
    return <LoadError error={resource.error} reload={resource.reload} />;
  const request = resource.data;
  if (!request) return <p role="status">Đang tải chi tiết yêu cầu…</p>;
  return (
    <div className="space-y-5">
      <a href="/requests" className="text-sm text-accent">
        ← Tìm dự án
      </a>
      <section className={panelClass + ' space-y-4'}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="min-w-0 break-words text-3xl font-bold">
            {request.title}
          </h1>
          <span className="rounded-lg bg-panel px-3 py-1 text-sm">
            {requestStatuses[request.status]}
          </span>
        </div>
        <p className="text-sm text-muted">
          Khách hàng · {request.customer_name}
        </p>
        <div className="flex flex-wrap gap-5 text-sm">
          <span>Ngân sách · {budgetLabel(request)}</span>
          <span>
            Bàn giao mong muốn · {dateLabel(request.desired_delivery)}
          </span>
        </div>
        <p className="whitespace-pre-wrap break-words text-sm leading-7">
          {request.description}
        </p>
        {request.skills && (
          <p className="break-words text-sm text-accent">{request.skills}</p>
        )}
        {request.reference_url && (
          <a
            href={request.reference_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm font-semibold text-accent"
          >
            Xem tài liệu tham khảo ↗
          </a>
        )}
        {request.status === 'AWARDED' && (
          <div className="rounded-xl bg-success-soft p-4 text-sm">
            <p>Đã chọn {request.selected_team_name} thực hiện dự án.</p>
            {request.canAccessProject && (
              <a
                href={'/projects/' + request.project_id}
                className="mt-2 inline-block font-semibold text-accent"
              >
                Mở dự án làm việc →
              </a>
            )}
          </div>
        )}
        {request.isOwner && request.status !== 'AWARDED' && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-4">
            <Button
              kind="secondary"
              onClick={() => setEditing((value) => !value)}
            >
              {editing ? 'Đóng chỉnh sửa' : 'Chỉnh sửa yêu cầu'}
            </Button>
            {request.status !== 'OPEN' && (
              <Button loading={busy} onClick={() => void status('OPEN')}>
                Mở nhận đề xuất
              </Button>
            )}
            {request.status === 'OPEN' && (
              <Button
                kind="secondary"
                disabled={busy}
                onClick={() => void status('PAUSED')}
              >
                Tạm dừng
              </Button>
            )}
            {request.status !== 'CLOSED' && request.status !== 'DRAFT' && (
              <Button
                kind="ghost"
                disabled={busy}
                onClick={() => void status('CLOSED')}
              >
                Đóng yêu cầu
              </Button>
            )}
          </div>
        )}
        {message && (
          <p role="alert" className="text-sm text-danger">
            {message}
          </p>
        )}
      </section>
      {editing &&
        request.isOwner &&
        resource.user &&
        request.status !== 'AWARDED' && (
          <RequestForm
            key={request.version}
            user={resource.user}
            request={request}
            onSaved={() => {
              setEditing(false);
              void resource.reload();
            }}
          />
        )}
      {resource.user ? (
        <RequestProposals
          request={request}
          user={resource.user}
          onChanged={resource.reload}
        />
      ) : (
        <p className={panelClass + ' text-sm'}>
          <a
            href={'/login?returnTo=/requests/' + id}
            className="font-semibold text-accent"
          >
            Đăng nhập
          </a>{' '}
          để gửi và theo dõi đề xuất của đội.
        </p>
      )}
    </div>
  );
}
function RequestProposals({
  request,
  user,
  onChanged,
}: {
  request: CustomerRequest;
  user: string;
  onChanged: () => Promise<void>;
}) {
  const [page, setPage] = useState(0);
  const proposals = useCommunityResource<MarketplacePageResult<Proposal>>(
    `community/requests/${request.id}/proposals?page=${page}${communityQueryId('proposal') ? '&proposalId=' + communityQueryId('proposal') : ''}`,
  );
  const reloadProposals = proposals.reload;
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void reloadProposals();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [reloadProposals]);
  const mine = useCommunityResource<MyTeams>(
    !request.isOwner && request.status === 'OPEN' ? 'community/me' : null,
  );
  const [selectedTeam, setSelectedTeam] = useState('');
  const selectedProposals = useCommunityResource<
    MarketplacePageResult<Proposal>
  >(
    selectedTeam
      ? `community/requests/${request.id}/proposals?teamId=${selectedTeam}`
      : null,
  );
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState<Proposal | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const ownedTeams =
    mine.data?.teams.filter((team) => team.owner_user_id === user) ?? [];
  const ownProposal = selectedProposals.data?.items[0];
  async function execute(proposal: Proposal, action: 'withdraw' | 'accept') {
    setBusy(true);
    setMessage('');
    try {
      const project = await communityRequest<number>(
        `community/requests/${request.id}/proposals/${proposal.id}/${action}`,
        user,
        { version: proposal.version },
        'PUT',
      );
      setConfirm(null);
      await proposals.reload();
      await onChanged();
      if (action === 'accept') {
        window.dispatchEvent(new Event('tasknest:sync'));
        navigateTo('/projects/' + project + '?tab=reputation');
      } else setMessage('Đã rút đề xuất.');
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-4">
      {communityQueryId('proposal') && <a href={'/requests/'+request.id} className="text-sm font-semibold text-accent">Xem tất cả đề xuất →</a>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">
          {request.isOwner ? 'Đề xuất từ các đội' : 'Đề xuất của đội bạn'}
        </h2>
        <Button
          kind="ghost"
          size="sm"
          onClick={() => {
            void proposals.reload();
            void onChanged();
          }}
        >
          Tải dữ liệu mới
        </Button>
      </div>
      {message && (
        <p role="status" className="rounded-xl bg-panel p-3 text-sm">
          {message}
        </p>
      )}
      {proposals.error ? (
        <LoadError error={proposals.error} reload={proposals.reload} />
      ) : !proposals.data ? (
        <p role="status">Đang tải đề xuất…</p>
      ) : (
        <>
          {proposals.data.items.map((proposal) => (
            <article key={proposal.id} className={panelClass + ' space-y-3'}>
              <div className="flex flex-wrap justify-between gap-3">
                <h3 className="text-lg font-semibold">
                  <a
                    className="text-accent"
                    href={'/teams/' + proposal.team_id}
                  >
                    {proposal.team_name}
                  </a>
                </h3>
                <span className="text-sm">
                  {proposalStatuses[proposal.status]}
                </span>
              </div>
              <div className="flex flex-wrap gap-4 text-sm">
                <strong>{money(proposal.amount)}</strong>
                <span>
                  {dateLabel(proposal.starts_on)} –{' '}
                  {dateLabel(proposal.ends_on)}
                </span>
                <span>{proposal.member_count} thành viên</span>
              </div>
              {request.budget_max != null &&
                Number(proposal.amount) > Number(request.budget_max) && (
                  <p className="text-sm text-warning">
                    Chi phí đề xuất cao hơn ngân sách tối đa đang công bố.
                  </p>
                )}
              <p className="whitespace-pre-wrap break-words text-sm leading-7">
                {proposal.plan}
              </p>
              {proposal.request_version !== request.version &&
                request.status !== 'AWARDED' && (
                  <p className="text-sm text-warning">
                    Yêu cầu đã thay đổi. Đội cần gửi lại đề xuất theo nội dung
                    mới trước khi khách hàng chọn.
                  </p>
                )}
              {request.status === 'OPEN' && proposal.status === 'SUBMITTED' && (
                <div className="flex flex-wrap gap-2">
                  {request.isOwner ? (
                    <Button
                      disabled={
                        proposal.request_version !== request.version || busy
                      }
                      onClick={() => setConfirm(proposal)}
                    >
                      Xem và chọn đội
                    </Button>
                  ) : (
                    proposal.team_owner === user && (
                      <>
                        <Button
                          kind="secondary"
                          disabled={busy}
                          onClick={() => {
                            setSelectedTeam(String(proposal.team_id));
                            setEditing(true);
                          }}
                        >
                          Chỉnh sửa đề xuất
                        </Button>
                        <Button
                          kind="ghost"
                          disabled={busy}
                          onClick={() => void execute(proposal, 'withdraw')}
                        >
                          Rút đề xuất
                        </Button>
                      </>
                    )
                  )}
                </div>
              )}
              {user && (
                <ProposalDiscussion
                  proposal={proposal}
                  user={user}
                  onChanged={proposals.reload}
                />
              )}
            </article>
          ))}
          {!proposals.data.items.length && (
            <p className={panelClass + ' text-sm text-muted'}>
              {request.isOwner
                ? 'Chưa có đội gửi đề xuất. Các đội sẽ thấy yêu cầu khi bạn mở nhận đề xuất.'
                : 'Bạn chưa gửi đề xuất cho yêu cầu này.'}
            </p>
          )}
          <Pagination
            page={page}
            total={proposals.data.total}
            size={20}
            onChange={setPage}
          />
        </>
      )}
      {confirm && (
        <div className={panelClass + ' space-y-4 border-accent'}>
          <h3 className="font-semibold">Chọn {confirm.team_name} thực hiện</h3>
          <p className="text-sm">
            Chi phí đề xuất {money(confirm.amount)} ·{' '}
            {dateLabel(confirm.starts_on)} – {dateLabel(confirm.ends_on)}.
          </p>
          <p className="text-sm leading-6 text-muted">
            Hệ thống tạo dự án với bạn là khách hàng, chủ đội quản lý triển khai
            và thành viên đội tham gia. Đề xuất và yêu cầu được giữ lại làm cơ
            sở hợp tác.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              loading={busy}
              onClick={() => void execute(confirm, 'accept')}
            >
              Chọn đội & tạo dự án
            </Button>
            <Button
              kind="secondary"
              disabled={busy}
              onClick={() => setConfirm(null)}
            >
              Quay lại
            </Button>
          </div>
        </div>
      )}
      {!request.isOwner && request.status === 'OPEN' && (
        <>
          {mine.error && <LoadError error={mine.error} reload={mine.reload} />}
          {ownedTeams.length > 0 ? (
            <div className={panelClass + ' space-y-4'}>
              <h3 className="text-lg font-semibold">Gửi đề xuất thực hiện</h3>
              <label className="block text-sm">
                Đội bạn đại diện
                <select
                  className={inputClass}
                  value={selectedTeam}
                  onChange={(event) => {
                    setSelectedTeam(event.target.value);
                    setEditing(true);
                  }}
                >
                  <option value="">Chọn đội bạn làm chủ</option>
                  {ownedTeams.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </label>
              {selectedTeam &&
                editing &&
                (selectedProposals.error ? (
                  <LoadError
                    error={selectedProposals.error}
                    reload={selectedProposals.reload}
                  />
                ) : !selectedProposals.data ? (
                  <p role="status">Đang tải đề xuất của đội…</p>
                ) : (
                  <ProposalForm
                    key={
                      selectedTeam +
                      '/' +
                      (ownProposal?.version ?? 'new') +
                      '/' +
                      request.version
                    }
                    request={request}
                    team={Number(selectedTeam)}
                    user={user}
                    proposal={ownProposal}
                    onSaved={async () => {
                      setEditing(false);
                      await proposals.reload();
                      await selectedProposals.reload();
                    }}
                  />
                ))}
            </div>
          ) : (
            mine.data && (
              <p className={panelClass + ' text-sm'}>
                Bạn cần đại diện một đội để gửi đề xuất.{' '}
                <a
                  href="/teams?view=mine"
                  className="font-semibold text-accent"
                >
                  Tạo hoặc quản lý đội →
                </a>
              </p>
            )
          )}
        </>
      )}
    </section>
  );
}
function ProposalForm(props: ComponentProps<typeof ProposalFormFields>) {
  return (
    <ComposerEntry
      user={props.user}
      scope={`request:${props.request.id}:team:${props.team}:proposal:${props.proposal?.version ?? 'new'}:request-version:${props.request.version}`}
      title={
        props.proposal ? 'Chỉnh sửa đề xuất thực hiện' : 'Gửi đề xuất thực hiện'
      }
      submitLabel={props.proposal ? 'Gửi lại đề xuất' : 'Gửi đề xuất'}
    >
      <ProposalFormFields {...props} />
    </ComposerEntry>
  );
}
function ProposalFormFields({
  request,
  team,
  user,
  proposal,
  onSaved,
}: {
  request: CustomerRequest;
  team: number;
  user: string;
  proposal?: Proposal;
  onSaved: () => Promise<void>;
}) {
  const [plan, setPlan] = useComposerField('plan', proposal?.plan ?? '');
  const [amount, setAmount] = useComposerField(
    'amount',
    proposal?.amount == null ? '' : String(proposal.amount),
  );
  const [start, setStart] = useComposerField(
    'start',
    proposal?.starts_on ?? '',
  );
  const [end, setEnd] = useComposerField(
    'end',
    proposal?.ends_on ?? request.desired_delivery,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const composer = useComposerStatus(busy, error);
  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await communityRequest(
        `community/requests/${request.id}/proposals`,
        user,
        {
          teamId: team,
          requestVersion: request.version,
          plan,
          amount: Number(amount),
          startsOn: start,
          endsOn: end,
          version: proposal?.version,
        },
        'PUT',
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
      onSubmit={(event) => void save(event)}
    >
      <fieldset disabled={busy} className="space-y-4">
        <legend className="sr-only">Nội dung đề xuất</legend>
        <TextField
          label="Chi phí đề xuất (VND)"
          type="number"
          required
          min={1}
          step={1}
          max={999999999999}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Ngày bắt đầu đề xuất"
            type="date"
            required
            value={start}
            onChange={(event) => setStart(event.target.value)}
          />
          <TextField
            label="Ngày bàn giao đề xuất"
            type="date"
            required
            min={start}
            value={end}
            onChange={(event) => setEnd(event.target.value)}
          />
        </div>
        <label className="block text-sm">
          Phạm vi, cách thực hiện và các mốc bàn giao
          <textarea
            className={inputClass}
            rows={6}
            required
            minLength={20}
            maxLength={4000}
            value={plan}
            onChange={(event) => setPlan(event.target.value)}
            placeholder="Nêu các chức năng cam kết, mốc bàn giao, tiêu chí nghiệm thu và nhân sự dự kiến."
          />
        </label>
        <p className="text-xs text-muted">
          Đề xuất chỉ được khách hàng và chủ đội xem. Bạn có thể cập nhật hoặc
          rút trước khi khách hàng chọn đội.
        </p>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        {!composer && (
          <Button type="submit" loading={busy}>
            {proposal ? 'Gửi lại đề xuất' : 'Gửi đề xuất'}
          </Button>
        )}
      </fieldset>
    </form>
  );
}
