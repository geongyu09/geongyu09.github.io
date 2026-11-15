'use client';

import { usePathname } from 'next/navigation';
import posthog from 'posthog-js';
import { useEffect } from 'react';
import { POSTHOG_HOST, POSTHOG_KEY } from '../../constants';
import {
  advance,
  createEngagement,
  markActive,
  setVisible,
} from './utils/engagement';

const FIRST_VISIT_KEY = 'ph_first_visit_at';
const FIRST_SESSION_KEY = 'ph_first_session';
const ACTIVITY_EVENTS = [
  'scroll',
  'keydown',
  'pointerdown',
  'pointermove',
  'touchstart',
] as const;

/** 이 브라우저의 첫 세션(탭)이면 'new', 그 뒤 세션이면 'returning'입니다. */
const getVisitorType = () => {
  if (!localStorage.getItem(FIRST_VISIT_KEY)) {
    localStorage.setItem(FIRST_VISIT_KEY, new Date().toISOString());
    sessionStorage.setItem(FIRST_SESSION_KEY, '1');
  }
  return sessionStorage.getItem(FIRST_SESSION_KEY) ? 'new' : 'returning';
};

const getScrollPercent = (el: Element = document.documentElement) => {
  const { scrollHeight, clientHeight, scrollTop } = el;
  const scrollable = scrollHeight - clientHeight;
  return scrollable > 0 ? Math.round((scrollTop / scrollable) * 100) : 100;
};

export default function PostHog() {
  const pathname = usePathname();

  useEffect(() => {
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      ui_host: 'https://us.posthog.com',
      defaults: '2026-08-30',
      disable_session_recording: true,
      // loaded는 첫 $pageview보다 먼저 실행되므로 첫 이벤트부터 visitor_type이 붙습니다.
      loaded: (instance) => {
        instance.register({ visitor_type: getVisitorType() });
      },
    });
  }, []);

  useEffect(() => {
    let engagement = createEngagement(Date.now(), !document.hidden);
    let maxScrollPercent = getScrollPercent();

    const flush = () => {
      engagement = advance(engagement, Date.now());
      const engagedSeconds = Math.round(engagement.engagedMs / 1000);
      if (engagedSeconds >= 1) {
        posthog.capture(
          'page_engagement',
          {
            page_path: pathname,
            engaged_seconds: engagedSeconds,
            max_scroll_percent: maxScrollPercent,
          },
          { transport: 'sendBeacon' },
        );
      }
      engagement = { ...engagement, engagedMs: 0 };
      maxScrollPercent = getScrollPercent();
    };

    const onActivity = (event: Event) => {
      engagement = markActive(engagement, Date.now());
      if (event.type !== 'scroll') return;
      const el =
        event.target instanceof Element
          ? event.target
          : document.documentElement;
      // 코드 블록 가로 스크롤처럼 세로로 스크롤되지 않는 요소는 비율에서 뺍니다.
      if (el.scrollHeight > el.clientHeight) {
        maxScrollPercent = Math.max(maxScrollPercent, getScrollPercent(el));
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) flush();
      engagement = setVisible(engagement, Date.now(), !document.hidden);
    };

    // scroll은 버블링되지 않아서, 모달 안쪽 스크롤까지 받으려면 캡처 단계에서 듣습니다.
    ACTIVITY_EVENTS.forEach((type) =>
      window.addEventListener(type, onActivity, {
        passive: true,
        capture: true,
      }),
    );
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      flush();
      ACTIVITY_EVENTS.forEach((type) =>
        window.removeEventListener(type, onActivity, { capture: true }),
      );
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [pathname]);

  return null;
}
