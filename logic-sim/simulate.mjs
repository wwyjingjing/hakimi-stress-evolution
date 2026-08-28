// 千局数值模拟：node logic-sim/simulate.mjs [局数=500]
// 目的：粗略探测 5 分钟切片的存活率/等级/应激/领养进度分布（参数全部可调）
import { RULES, finalDamage, stressStep, expNeed, waveSize, spawnInterval, hachimiAdopt, applyUpgrade } from './core.mjs';

const N = Number(process.argv[2] || 500);
const DT = 0.05;
const DURATION = 300;
const PLAYER_RAW_DPS = Number(process.env.DPS || 40); // 远程等效 DPS（可用 DPS=xx 覆盖）
const MELEE_DPS = Number(process.env.MELEE || 40);  // 数据线横扫（AoE 清怪，等效 DPS）
const DODGE = Number(process.env.DODGE || 0.6);      // 走位减伤率：模拟假设玩家躲开 60% 接触伤害
const BOSS_AT = 120;
const BOSS_HP = 1000;
const ENEMY_TYPES = [
  { id: 'naimao', hp: 20, speed: 60, dmg: 5 },
  { id: 'jiemao', hp: 25, speed: 70, dmg: 6 },
  { id: 'xiaohou', hp: 22, speed: 85, dmg: 6 },
];

function oneRun(seedRng) {
  const p = { hp: 100, hpMax: 100, dmgMult: 1, speedMult: 1 };
  let stress = 0, mode = false, honey = 0, level = 1, kills = 0, modeCount = 0;
  let enemies = [];          // {type,hp,dist,dmg,speed,enraged,estress,cd}
  let nextSpawn = spawnInterval(0);
  let time = 0, boss = null, bossKilled = false, deathCause = '';
  let bossSpawned = false;

  const spawnWave = () => {
    const n = waveSize(time);
    for (let i = 0; i < n; i++) {
      const type = ENEMY_TYPES[Math.floor(seedRng() * ENEMY_TYPES.length)];
      enemies.push({ type, hp: type.hp, dist: 550 + seedRng() * 170, dmg: type.dmg, enraged: false, estress: 0, cd: 0 });
    }
  };

  while (time < DURATION) {
    // 刷怪
    nextSpawn -= DT;
    if (nextSpawn <= 0) { spawnWave(); nextSpawn = spawnInterval(time); }

    // BOSS
    if (!bossSpawned && time >= BOSS_AT) { bossSpawned = true; boss = { hp: BOSS_HP, cd: 0 }; }
    if (boss) {
      boss.cd -= DT;
      if (boss.cd <= 0) {
        p.hp -= 8 * (1 - DODGE) * (mode ? 1.3 : 1);  // 猴王香蕉弹基础 8/秒（实际为 10/发），走位减 60%
        stress = stressStep(stress, RULES.stress.hurt, { mode }).value; // 简化：受伤+15 每跳
        boss.cd = 1;
      }
      boss.hp -= (PLAYER_RAW_DPS + MELEE_DPS) * p.dmgMult * (mode ? 1.3 : 1) * DT * 0.7; // BOSS 承担 70% 火力
      if (boss.hp <= 0) { bossKilled = true; boss = null; }
    }

    // 玩家输出：先近战清贴身（数据线），再远程分摊
    const melee = MELEE_DPS * p.dmgMult * (mode ? 1.3 : 1) * DT;
    let remM = melee;
    for (const e of enemies) {
      if (e.dist > 45) continue;
      if (remM <= 0) break;
      const dealt = Math.min(e.hp, remM);
      e.hp -= dealt; e.estress += dealt * RULES.enemyStressPerDmg; remM -= dealt;
    }
    // 远程输出
    const dps = PLAYER_RAW_DPS * p.dmgMult * (mode ? 1.3 : 1) * DT;
    let rem = dps;
    for (const e of enemies) { if (rem <= 0) break; const need = e.hp; const dealt = Math.min(need, rem); e.hp -= dealt; e.estress += dealt * RULES.enemyStressPerDmg; rem -= dealt; }
    enemies = enemies.filter(e => {
      if (e.hp > 0) return true;
      kills++; honey += 2; stress = stressStep(stress, RULES.stress.kill, { mode }).value;
      return false;
    });

    // 敌人移动/接触
    for (const e of enemies) {
      e.dist -= e.type.speed * (e.enraged ? RULES.enrage.speedMult : 1) * DT;
      if (e.dist <= 0) {
        e.cd -= DT;
        if (e.cd <= 0) {
          e.cd = 1;
          const taken = e.dmg * (1 - DODGE) * (mode ? 1 + RULES.stress.penalty : 1);
          p.hp -= taken;
          stress = stressStep(stress, RULES.stress.hurt, { mode }).value;
        }
      }
    }
    // 敌人狂暴：受击累计应激满 100 → 速度×1.2、易伤×1.3
    for (const e of enemies) {
      if (!e.enraged && e.estress >= 100) e.enraged = true;
    }

    // 玩家应激推进（环绕检测简化）
    const near = enemies.filter(e => e.dist <= 160).length;
    const net = (near >= 3 ? RULES.stress.surround : 0);
    const st = stressStep(stress, net, { mode });
    stress = st.value;
    if (st.mode !== mode) { mode = st.mode; if (mode) modeCount++; }

    // 掉落升级
    const need = expNeed(level);
    if (honey >= need) {
      honey -= need; level++;
      const kinds = ['dmg', 'hp', 'speed'];
      applyUpgrade(p, kinds[Math.floor(seedRng() * kinds.length)]);
    }

    if (p.hp <= 0) { deathCause = boss && !bossKilled ? '猴王' : '杂兵'; break; }
    time += DT;
  }

  const hpPct = Math.max(0, Math.min(1, p.hp / p.hpMax));
  return {
    win: time >= DURATION,
    time: Math.round(time),
    level, kills, modeCount,
    adopt: hachimiAdopt(hpPct),
    deathCause: time >= DURATION ? '' : deathCause,
    bossKilled,
  };
}

const rng = () => Math.random();
const runs = [];
for (let i = 0; i < N; i++) runs.push(oneRun(rng));
const avg = (f) => runs.reduce((s, r) => s + f(r), 0) / N;
const winRate = runs.filter(r => r.win).length / N;
console.log('=== 千局模拟（' + N + ' 局，步长 ' + DT + 's）===');
console.log('存活率(撑到300s):', (winRate * 100).toFixed(1) + '%');
console.log('平均存活时长:', avg(r => r.time).toFixed(1) + 's');
console.log('平均等级:', avg(r => r.level).toFixed(2));
console.log('平均击杀:', avg(r => r.kills).toFixed(1));
console.log('平均应激模式次数:', avg(r => r.modeCount).toFixed(2));
console.log('平均领养进度:', avg(r => r.adopt).toFixed(0) + '%');
console.log('BOSS击杀率(撑到见BOSS的局):', (runs.filter(r => r.time >= 120 && r.bossKilled).length / Math.max(1, runs.filter(r => r.time >= 120).length) * 100).toFixed(1) + '%');
console.log('死亡归因:', Object.entries(runs.reduce((a, r) => { if (!r.win && r.deathCause) a[r.deathCause] = (a[r.deathCause] || 0) + 1; return a; }, {})).map(([k, v]) => k + ' ' + v + '局').join('，') || '无');
