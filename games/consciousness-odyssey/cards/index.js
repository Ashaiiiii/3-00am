/* ==========================================================================
   《意識之途：無盡命運》 — 120 張事件卡總索引（8 個卡池模組 × 15 張）
   ========================================================================== */

import { POOL_A } from "./pool-a.js?v=20261227b";
import { POOL_B } from "./pool-b.js?v=20261227b";
import { POOL_C } from "./pool-c.js?v=20261227b";
import { POOL_D } from "./pool-d.js?v=20261227b";
import { POOL_E } from "./pool-e.js?v=20261227b";
import { POOL_F } from "./pool-f.js?v=20261227b";
import { POOL_G } from "./pool-g.js?v=20261227b";
import { POOL_H } from "./pool-h.js?v=20261227b";

export const CARD_POOLS = {
  A: POOL_A,
  B: POOL_B,
  C: POOL_C,
  D: POOL_D,
  E: POOL_E,
  F: POOL_F,
  G: POOL_G,
  H: POOL_H
};

export const CARDS_ALL = [
  ...POOL_A,
  ...POOL_B,
  ...POOL_C,
  ...POOL_D,
  ...POOL_E,
  ...POOL_F,
  ...POOL_G,
  ...POOL_H
];

export const CARDS_BY_ID = Object.fromEntries(CARDS_ALL.map((c) => [c.id, c]));
