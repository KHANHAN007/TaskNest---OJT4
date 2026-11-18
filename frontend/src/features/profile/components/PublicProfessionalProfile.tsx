import {
  availabilityLabels,
  collaborationLabels,
  type ProfessionalProfile,
} from '../model/professional-profile';
import { panelClass } from '../../community/community.api';

export function PublicProfessionalProfile({
  profile,
}: {
  profile: ProfessionalProfile;
}) {
  const links = [
    { label: 'GitHub', url: profile.github_url },
    { label: 'LinkedIn', url: profile.linkedin_url },
    { label: 'Website', url: profile.website_url },
  ].filter((link) => link.url);
  return (
    <div className="space-y-5">
      <section className={panelClass + ' space-y-4'}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Giới thiệu chuyên môn</h2>
          <span className="rounded-lg bg-panel px-3 py-1 text-sm">
            {availabilityLabels[profile.availability ?? 'BUSY']}
          </span>
        </div>
        {profile.about && (
          <p className="whitespace-pre-wrap break-words text-sm leading-7">
            {profile.about}
          </p>
        )}
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          {profile.location && <span>{profile.location}</span>}
          {profile.experience_years != null && (
            <span>
              {profile.experience_years === 0
                ? 'Đang bắt đầu sự nghiệp'
                : profile.experience_years + ' năm kinh nghiệm'}
            </span>
          )}
          {profile.weekly_hours != null && (
            <span>Có thể tham gia {profile.weekly_hours} giờ/tuần</span>
          )}
        </div>
        {!!profile.skills?.length && (
          <div>
            <h3 className="mb-2 text-sm font-semibold">Kỹ năng</h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="max-w-full break-words rounded-lg bg-tint px-3 py-1 text-sm text-accent"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
        {!!profile.desired_roles?.length && (
          <div>
            <h3 className="mb-2 text-sm font-semibold">Vị trí mong muốn</h3>
            <p className="text-sm">{profile.desired_roles.join(' · ')}</p>
          </div>
        )}
        {!!profile.collaboration_modes?.length && (
          <p className="text-sm text-muted">
            {profile.collaboration_modes
              .map((mode) => collaborationLabels[mode])
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}
        {!!links.length && (
          <div className="flex flex-wrap gap-3 border-t border-line pt-4">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.url!}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-accent"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        )}
      </section>
      {!!profile.portfolio_items?.length && (
        <section className="space-y-3">
          <div>
            <h2 className="text-xl font-semibold">Sản phẩm tiêu biểu</h2>
            <p className="mt-1 text-xs text-muted">
              Sản phẩm và vai trò do thành viên giới thiệu.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {profile.portfolio_items.map((item, index) => (
              <article
                key={index}
                className={panelClass + ' min-w-0 space-y-3'}
              >
                <h3 className="break-words text-lg font-semibold">
                  {item.title}
                </h3>
                <p className="break-words text-sm text-accent">{item.role}</p>
                {item.description && (
                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted">
                    {item.description}
                  </p>
                )}
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-sm font-semibold text-accent"
                  >
                    Xem sản phẩm ↗
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
