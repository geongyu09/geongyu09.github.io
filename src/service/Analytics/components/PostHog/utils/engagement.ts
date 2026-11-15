export const IDLE_LIMIT_MS = 30_000;

export type Engagement = {
  engagedMs: number;
  lastAt: number;
  activeUntil: number;
  visible: boolean;
};

export const createEngagement = (now: number, visible: boolean) => ({
  engagedMs: 0,
  lastAt: now,
  activeUntil: now + IDLE_LIMIT_MS,
  visible,
});

/** 마지막 기록 뒤로, 탭이 보이고 마지막 입력 후 30초 안인 시간만 더합니다. */
export const advance = (state: Engagement, now: number): Engagement => ({
  ...state,
  engagedMs:
    state.engagedMs +
    (state.visible
      ? Math.max(0, Math.min(now, state.activeUntil) - state.lastAt)
      : 0),
  lastAt: now,
});

export const markActive = (state: Engagement, now: number): Engagement => ({
  ...advance(state, now),
  activeUntil: now + IDLE_LIMIT_MS,
});

// 탭으로 돌아온 것도 사용자 입력으로 보고 비활동 타이머를 다시 시작합니다.
export const setVisible = (
  state: Engagement,
  now: number,
  visible: boolean,
): Engagement => ({
  ...advance(state, now),
  visible,
  activeUntil: visible ? now + IDLE_LIMIT_MS : state.activeUntil,
});
