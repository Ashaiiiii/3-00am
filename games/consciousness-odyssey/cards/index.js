/* ==========================================================================
   《意識之途：無盡命運》 — 135 張事件卡總索引（8 核心卡池 × 15 + 特殊 6 + 輪迴真相 9）
   ========================================================================== */

import { POOL_A } from "./pool-a.js?v=20261229e";
import { POOL_B } from "./pool-b.js?v=20261229e";
import { POOL_C } from "./pool-c.js?v=20261229e";
import { POOL_D } from "./pool-d.js?v=20261229e";
import { POOL_E } from "./pool-e.js?v=20261229e";
import { POOL_F } from "./pool-f.js?v=20261229e";
import { POOL_G } from "./pool-g.js?v=20261229e";
import { POOL_H } from "./pool-h.js?v=20261229e";
import { POOL_SPECIAL } from "./pool-special.js?v=20261229e";
import { POOL_TRUTH } from "./pool-truth.js?v=20261229e";

export const CARD_POOLS = {
  A: POOL_A,
  B: POOL_B,
  C: POOL_C,
  D: POOL_D,
  E: POOL_E,
  F: POOL_F,
  G: POOL_G,
  H: POOL_H,
  SPECIAL: POOL_SPECIAL,
  TRUTH: POOL_TRUTH
};

export const CARDS_ALL = [
  ...POOL_A,
  ...POOL_B,
  ...POOL_C,
  ...POOL_D,
  ...POOL_E,
  ...POOL_F,
  ...POOL_G,
  ...POOL_H,
  ...POOL_SPECIAL,
  ...POOL_TRUTH
];

export const CARDS_BY_ID = Object.fromEntries(CARDS_ALL.map((c) => [c.id, c]));
