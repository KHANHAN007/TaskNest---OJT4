interface ProjectAvatarProps {
  code: string;
  name: string;
  colorClass?: string;
  imageUrl?: string;
  className?: string;
}

export function ProjectAvatar({
  code,
  name,
  colorClass,
  imageUrl,
  className = '',
}: ProjectAvatarProps) {
  const fallbackColor =
    colorClass ||
    'bg-gradient-to-br from-indigo-500/20 to-purple-600/20 text-indigo-300 border-indigo-500/30';

  return (
    <div
      title={name}
      aria-label={`Logo dự án ${name}`}
      className={`flex size-10 shrink-0 items-center justify-center rounded-xl border font-bold text-xs tracking-wider shadow-xs select-none ${fallbackColor} ${className}`}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt=""
          className="size-full rounded-xl object-cover"
        />
      ) : (
        code.slice(0, 2).toUpperCase()
      )}
    </div>
  );
}
