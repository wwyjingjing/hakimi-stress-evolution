import { _decorator, Component, Node, Vec3, Graphics, Color } from 'cc';
import { EnemyData } from '../data/DataLoader';
const { ccclass } = _decorator;

/** 杂兵：追踪 + 接触伤害 + 应激狂暴（易伤+30%） */
@ccclass('Enemy')
export class Enemy extends Component {
  data: EnemyData | null = null;
  hp = 1;
  radius = 24;
  enraged = false;
  player: Node | null = null;
  stress: any = null;
  onKill: (pos: Vec3) => void = () => {};
  onContactDamage: (dmg: number) => void = () => {};

  private pool: any = null;
  private speedMult = 1;
  private takeDmgMult = 1;    // 狂暴后受到伤害 ×1.3（易伤）
  private stressVal = 0;
  private attackCd = 0;

  init(d: EnemyData, player: Node, pool: any, stress: any, onKill: (pos: Vec3) => void, onContact: (dmg: number) => void) {
    this.data = d;
    this.hp = d.hp;
    this.radius = d.radius;
    this.player = player;
    this.pool = pool;
    this.stress = stress;
    this.onKill = onKill;
    this.onContactDamage = onContact;
    this.enraged = false;
    this.speedMult = 1;
    this.takeDmgMult = 1;
    this.stressVal = 0;
    this.attackCd = 0;
    this.node.setPosition(this.spawnPos());
    const g = this.node.getComponent(Graphics);
    if (g) { g.clear(); g.fillColor = new Color(120, 160, 200); g.circle(0, 0, this.radius); g.fill(); }
  }

  update(dt: number) {
    if (!this.data || !this.player) return;
    this.attackCd -= dt;
    const p = this.node.position;
    const t = this.player.position;
    const dx = t.x - p.x, dy = t.y - p.y;
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      this.node.setPosition(p.x + (dx / len) * this.data.speed * this.speedMult * dt,
                            p.y + (dy / len) * this.data.speed * this.speedMult * dt, 0);
    }
    // 接触伤害（原型简化：每秒一次）
    if (len < this.radius + 26 && this.attackCd <= 0) {
      this.attackCd = 1.0;
      this.onContactDamage(this.data.dmg);
    }
  }

  takeDamage(v: number) {
    this.hp -= v * this.takeDmgMult;
    // 万物皆可应激：敌人被打也会累积应激（每点伤害 +0.2）
    this.stressVal += v * 0.2;
    if (!this.enraged && this.stressVal >= 100) this.enrage();
    if (this.hp <= 0) this.die();
  }

  private enrage() {
    this.enraged = true;
    this.speedMult = 1.2;
    this.takeDmgMult = 1.3;   // 应激后承伤 +30%（易伤窗口）
    const g = this.node.getComponent(Graphics);
    if (g) { g.clear(); g.fillColor = new Color(255, 80, 60); g.circle(0, 0, this.radius * 1.15); g.fill(); }
  }

  private die() {
    this.onKill(this.node.position);
    this.stress?.addKill();
    this.pool?.release(this.node);
  }

  private spawnPos(): Vec3 {
    const a = Math.random() * Math.PI * 2;
    const r = 550 + Math.random() * 170;
    return new Vec3(Math.cos(a) * r, Math.sin(a) * r, 0);
  }
}
