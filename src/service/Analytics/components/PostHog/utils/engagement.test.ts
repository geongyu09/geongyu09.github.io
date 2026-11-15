import { expect, test } from 'bun:test';
import {
  advance,
  createEngagement,
  markActive,
  setVisible,
} from './engagement';

test('활동 중 시간만 합산하고 30초 비활동과 숨김 시간은 제외합니다', () => {
  let state = createEngagement(0, true);

  state = markActive(state, 10_000);
  expect(state.engagedMs).toBe(10_000);

  // 마지막 입력(10초) 뒤 30초가 지난 40초까지만 셉니다.
  state = advance(state, 100_000);
  expect(state.engagedMs).toBe(40_000);

  state = markActive(state, 110_000);
  state = setVisible(state, 115_000, false);
  expect(state.engagedMs).toBe(45_000);

  // 숨겨진 동안의 입력과 시간은 더하지 않습니다.
  state = markActive(state, 120_000);
  state = setVisible(state, 200_000, true);
  expect(state.engagedMs).toBe(45_000);

  state = advance(state, 205_000);
  expect(state.engagedMs).toBe(50_000);
});
