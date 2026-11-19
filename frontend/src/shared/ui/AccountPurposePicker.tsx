import { purposeLabels, hasPurpose, togglePurpose } from '../account-purpose';
const descriptions: Record<string, string> = {
  CLIENT: 'Đăng yêu cầu, tìm đội phát triển và nghiệm thu sản phẩm.',
  DEVELOPER: 'Giới thiệu năng lực, tìm đội và tham gia dự án.',
};
export function AccountPurposePicker({
  value,
  onChange,
  disabled = false,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="mb-3 text-lg font-semibold">
        Bạn muốn làm gì trên TaskNest?
      </legend>
      {(['CLIENT', 'DEVELOPER'] as const).map((purpose) => (
        <label
          key={purpose}
          className={
            'flex cursor-pointer items-start gap-3 rounded-xl border p-4 ' +
            (hasPurpose(value, purpose)
              ? 'border-accent bg-tint'
              : 'border-line bg-surface')
          }
        >
          <input
            type="checkbox"
            name={'accountPurpose-' + purpose}
            value={purpose}
            checked={hasPurpose(value, purpose)}
            onChange={(event) =>
              onChange(togglePurpose(value, purpose, event.target.checked))
            }
            className="mt-1"
          />
          <span>
            <strong className="block text-sm">{purposeLabels[purpose]}</strong>
            <span className="mt-1 block text-xs leading-5 text-muted">
              {descriptions[purpose]}
            </span>
          </span>
        </label>
      ))}
      <p className="text-xs leading-5 text-muted">
        Có thể chọn cả hai và thay đổi bất cứ lúc nào. Đây là nhu cầu sử dụng,
        không giới hạn quyền của tài khoản. Bạn có thể làm dev cho một dự án và
        thuê đội khác cho dự án của mình.
      </p>
    </fieldset>
  );
}
