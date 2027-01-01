import Eyebrow from '@/components/ds/Eyebrow';
import ROUTE_PATH from '@/constants/path/routePath';
import { getLatestPost } from '@/lib/post/post';
import { getRecencyLabel } from '@/utils/getRecencyLabel';
import Image from 'next/image';
import Link from 'next/link';

export default function HomeBannerSection() {
  const latest = getLatestPost();
  const postHref = ROUTE_PATH.POST_DETAIL({ slug: latest.slug });
  const recencyLabel = getRecencyLabel(latest.data.timeStamps);

  return (
    <section className="border-b border-ink-200">
      <div className="max-w-container mx-auto px-s-5 lg:px-s-7 pt-s-7 pb-s-7 md:pt-s-9 md:pb-s-8">
        <div className="grid gap-s-7 md:gap-s-8 md:grid-cols-[1.7fr_1fr] items-start">
          {/* LEFT — Now writing */}
          <div>
            <div className="flex items-center gap-s-2 mb-s-5">
              <span
                aria-hidden
                className="w-[7px] h-[7px] rounded-pill bg-blue-600"
              />
              <Eyebrow className="text-ink-900">Now writing</Eyebrow>
              <span className="font-mono text-[11px] text-ink-500 tracking-[0.06em]">
                · {latest.data.date}
              </span>
            </div>

            <h1 className="text-[32px] md:text-[40px] leading-[1.2] tracking-[-0.02em] font-medium m-0 max-w-[600px]">
              <span className="text-ink-500">{recencyLabel},</span>
              <br />
              {latest.data.title}
              <span className="text-ink-500"> 에 대해 썼습니다.</span>
            </h1>

            <Link
              href={postHref}
              className="inline-flex items-center gap-s-2 mt-s-5 text-[13px] text-blue-600 border-b border-blue-600 pb-[2px]"
            >
              계속 읽기 <span aria-hidden>→</span>
            </Link>
          </div>

          {/* RIGHT — 최신 글 썸네일 */}
          <Link href={postHref} className="block">
            {/* 썸네일마다 비율(2:1, 16:9)이 달라 자르지 않고 원본 비율대로 둡니다. */}
            <Image
              src={latest.data.thumbnail}
              alt={`${latest.data.title} 썸네일`}
              width={1920}
              height={1080}
              sizes="(min-width: 768px) 40vw, 100vw"
              // 테두리 없이 배경에 섞이도록 네 가장자리를 투명하게 흐리고, 다크 모드에서는 흰 배경이 페이지 배경(#1a1a1a)과 같은 색이 되도록 명암을 90%만 뒤집습니다.
              className="h-auto w-full dark:hue-rotate-180 dark:invert-[.9] [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-16px),transparent),linear-gradient(to_bottom,transparent,black_16px,black_calc(100%-16px),transparent)]"
              priority
              unoptimized
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
