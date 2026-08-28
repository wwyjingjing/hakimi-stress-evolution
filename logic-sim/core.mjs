// 引擎无关的纯规则函数：供 Node 单元测试与数值模拟复用，与 cocos-starter 口径一致（数值表 §0/§6/§7，可调）
export const RULES = {
  stress: { max: 100, kill: 2, hurt: 15, surround: 1, decay: 3, modeDecay: 6, penalty: 0.3, bonus: 0.3 },
  exp: { base: 10, pow: 1.5 },
  wave: { base: 1, perSec: 55, cap: 4 },
  interval: { start: 1.0, end: 0.7, total: 300 },
  enemyStressPerDmg: 0.2,
  enrage: { speedMult: 1.2, takeDmgMult: 1.3 },
  upgrades: { dmg: 0.15, hp: 15, speed: 0.10 },
};

/** 歧化稀释：同类加成累计超过 50% 的部分收益减半（0.3+0.3 → 1.55） */
export function dilutedMult(bonuses = []) {
  let multiplier = 1;
  let countedAtFull = 0;
  for (const b of bonuses) {
    const room = Math.max(0, 0.5 - countedAtFull);
    const full = Math.min(b, room);
    const half = b - full;
    countedAtFull += full;
    multiplier += full + half * 0.5;
  }
  return multiplier;
}

/** 伤害公式：基础 × 稀释乘区 × 应激版(1+bonus 只乘一次) × 敌人易伤 × 克制 × 暴击 */
export function finalDamage(base, {
  dmgMult = 1, stressMode = false, stressBonus = RULES.stress.bonus,
  enraged = false, enrageMult = RULES.enrage.takeDmgMult,
  counter = 1, crit = false, critMult = 1.5,
} = {}) {
  let m = dilutedMult([dmgMult - 1]);
  if (stressMode) m *= 1 + stressBonus;
  if (enraged) m *= enrageMult;
  m *= counter;
  if (crit) m *= critMult;
  return base * m;
}

/** 应激推进：输入当前值 + 帧内净增量，输出新值与是否进入/维持应激模式 */
export function stressStep(value, netDelta, { max = RULES.stress.max, decay = RULES.stress.decay, modeDecay = RULES.stress.modeDecay, mode = false } = {}) {
  const drain = mode ? -modeDecay : -decay;
  const v = Math.max(0, Math.min(max, value + netDelta + drain));
  return { value: v, mode: v >= max };
}

/** 敌人应激（每点伤害 +0.2 → 满 100 狂暴） */
export function enemyStress(dmg) { return dmg * RULES.enemyStressPerDmg; }

/** 升级经验需求：10 × n^1.5 */
export function expNeed(level) { return Math.round(RULES.exp.base * Math.pow(level, RULES.exp.pow)); }

/** 波次规模与刷怪间隔（随时间缩放） */
export function waveSize(elapsed) { return Math.min(RULES.wave.cap, RULES.wave.base + Math.floor(elapsed / RULES.wave.perSec)); }
export function spawnInterval(elapsed) {
  const { start, end, total } = RULES.interval;
  return Math.max(end, start - (elapsed / total) * (start - end));
}

/** 哈基米德公式：领养进度 = 100% - 剩余血量% */
export function hachimiAdopt(hpPct) { return Math.round((1 - Math.max(0, Math.min(1, hpPct))) * 100); }

/** 三选一升级效果 */
export function applyUpgrade(stats, kind) {
  const u = RULES.upgrades;
  if (kind === 'dmg') stats.dmgMult += u.dmg;
  else if (kind === 'hp') { stats.hpMax += u.hp; stats.hp = Math.min(stats.hpMax, stats.hp + u.hp); }
  else if (kind === 'speed') stats.speedMult += u.speed;
  return stats;
}
