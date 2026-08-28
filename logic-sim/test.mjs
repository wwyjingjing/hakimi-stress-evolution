// 规则层单元测试：node logic-sim/test.mjs（零依赖）
import assert from 'node:assert/strict';
import {
  RULES, dilutedMult, finalDamage, stressStep, enemyStress,
  expNeed, waveSize, spawnInterval, hachimiAdopt, applyUpgrade,
} from './core.mjs';

let passed = 0;
function t(name, fn) { fn(); passed++; console.log('  ✔ ' + name); }

console.log('== 歧化稀释 ==');
t('零加成 = 1', () => assert.equal(dilutedMult([]), 1));
t('50% 内全额', () => assert.ok(Math.abs(dilutedMult([0.3, 0.2]) - 1.5) < 1e-9));
t('超 50% 减半', () => {
  // 0.3 全额 + 0.3 中 0.2 全额 0.1 减半 = 1 + 0.3 + 0.2 + 0.05 = 1.55
  assert.ok(Math.abs(dilutedMult([0.3, 0.3]) - 1.55) < 1e-9);
});

console.log('== 伤害公式 ==');
t('基础伤害', () => assert.equal(finalDamage(12), 12));
t('应激模式 ×1.3 只乘一次', () => {
  // 10 × 1.3 = 13
  assert.ok(Math.abs(finalDamage(10, { stressMode: true }) - 13) < 1e-9);
});
t('敌人狂暴易伤 ×1.3', () => {
  assert.ok(Math.abs(finalDamage(50, { enraged: true }) - 65) < 1e-9);
});
t('应激+易伤叠加', () => {
  assert.ok(Math.abs(finalDamage(12, { stressMode: true, enraged: true }) - 12 * 1.3 * 1.3) < 1e-9);
});
t('暴击 ×1.5', () => {
  assert.ok(Math.abs(finalDamage(50, { crit: true }) - 75) < 1e-9);
});

console.log('== 应激条 ==');
t('击杀阳性增量（不含帧衰减）', () => {
  const s = stressStep(0, 10 * RULES.stress.kill, { decay: 0 });
  assert.equal(s.value, 20); assert.equal(s.mode, false);
});
t('满值进模式', () => {
  const s = stressStep(98, 15, { decay: 0 });
  assert.equal(s.value, 100); assert.equal(s.mode, true);
});
t('常态衰减 -3/秒', () => {
  const s = stressStep(100, 0);
  assert.equal(s.value, 97);
});
t('模式内衰减翻倍(-6/秒)', () => {
  const s = stressStep(100, 0, { mode: true });
  assert.equal(s.value, 94);
});
t('上限外扩有效', () => {
  const s = stressStep(124, 0, { max: 125, decay: 0 });
  assert.equal(s.value, 124); assert.equal(s.mode, false);
});

console.log('== 敌人应激 ==');
t('每点伤害 +0.2', () => assert.ok(Math.abs(enemyStress(50) - 10) < 1e-9));

console.log('== 经验曲线 ==');
t('需求 = 10×n^1.5', () => {
  assert.equal(expNeed(1), 10);
  assert.equal(expNeed(2), 28); // round(10*2.828427)
});

console.log('== 波次缩放 ==');
t('刷怪间隔封顶(1.0→0.7)', () => {
  assert.ok(spawnInterval(0) >= 0.999 && spawnInterval(300) >= 0.699 && spawnInterval(999) === 0.7);
});
t('波次 1→4 封顶', () => {
  assert.equal(waveSize(0), 1);
  assert.equal(waveSize(300), 4);
});

console.log('== 哈基米德公式 ==');
t('30% 血 → 70% 领养', () => assert.equal(hachimiAdopt(0.3), 70));
t('满血 → 0% 领养', () => assert.equal(hachimiAdopt(1), 0));

console.log('== 三选一升级 ==');
t('伤害 +15%', () => {
  const s = applyUpgrade({ dmgMult: 1 }, 'dmg');
  assert.ok(Math.abs(s.dmgMult - 1.15) < 1e-9);
});
t('血量上限 +15 且回满该增量', () => {
  const s = applyUpgrade({ hp: 100, hpMax: 100 }, 'hp');
  assert.equal(s.hpMax, 115); assert.equal(s.hp, 115);
});

console.log('\n✅ 全部通过：' + passed + ' 项断言');
