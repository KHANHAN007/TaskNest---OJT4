import { purposeLabels } from '../account-purpose';
const descriptions: Record<string, string> = {
  CLIENT: 'Đăng yêu cầu, tìm đội phát triển và nghiệm thu sản phẩm.',
  DEVELOPER: 'Giới thiệu năng lực, tìm đội và tham gia dự án.',
  BOTH: 'Vừa tìm đội thực hiện, vừa tham gia phát triển sản phẩm.',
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
        Bạn muốn sử dụng TaskNest với vai trò nào?
      </legend>
      {['CLIENT', 'DEVELOPER', 'BOTH'].map((purpose) => (
        <label
          key={purpose}
          className={
            'flex cursor-pointer items-start gap-3 rounded-xl border p-4 ' +
            (value === purpose
              ? 'border-accent bg-tint'
              : 'border-line bg-surface')
          }
        >
          <input
            type="radio"
            name="accountPurpose"
            value={purpose}
            checked={value === purpose}
            onChange={() => onChange(purpose)}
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
        Lựa chọn giúp gợi ý nội dung phù hợp. Bạn vẫn dùng được các tính năng
        khác và có thể thay đổi sau.
      </p>
    </fieldset>
  );
}
