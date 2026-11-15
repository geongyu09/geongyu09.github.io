import cn from '@/utils/cn';
import { GoGitPullRequest } from 'react-icons/go';

interface Props {
  className?: string;
}

/** 아직 머지되지 않은 PR이라는 표시입니다. */
export default function OpenPrBadge({ className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-[3px] rounded-full border border-blue-600 px-[7px] py-[1px] font-mono text-[12px] text-blue-600',
        className,
      )}
    >
      <GoGitPullRequest size={12} />
      Open
    </span>
  );
}
