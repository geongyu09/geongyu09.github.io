import Chip from '@/components/ds/Chip';

interface Props {
  stack: string[];
}

/** 프로젝트에서 쓴 기술을 모달 머리에 칩으로 늘어놓습니다. */
export default function ProjectStackList({ stack }: Props) {
  return (
    <ul
      aria-label="기술 스택"
      className="m-0 mt-s-3 flex list-none flex-wrap gap-s-2 p-0"
    >
      {stack.map((name) => (
        <li key={name}>
          <Chip interactive={false} className="text-[13px]">
            {name}
          </Chip>
        </li>
      ))}
    </ul>
  );
}
