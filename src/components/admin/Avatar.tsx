import { initials } from '../../lib/format';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

const TONES = [1, 2, 3, 4, 5] as const;

function toneFor(name: string): number {
  let sum = 0;
  for (let index = 0; index < name.length; index += 1) sum += name.charCodeAt(index);
  return TONES[sum % TONES.length];
}

export function Avatar({ name, size = 'md' }: AvatarProps) {
  return (
    <span className={`adm-avatar adm-avatar--${size} adm-avatar--tone-${toneFor(name)}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
