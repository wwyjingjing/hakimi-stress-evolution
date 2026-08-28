import { _decorator, Component, Node, Vec3, Vec2, Graphics, Color, instantiate } from 'cc';
const { ccclass, property } = _decorator;

/** 香蕉弹：直线飞向玩家 */
@ccclass('Banana')
export class Banana extends Component {
  dir = new Vec2(0, -1);
  dmg = 10;
  speed = 420;
  player: Node | null = null;
  life = 3;
  root: Node | null = null;

  init(dir: Vec2, dmg: number, player: Node, root: Node) {
    this.dir = dir;
    this.dmg = dmg;
    this.player = player;
    this.root = root;
  }

  update(dt: number) {
    this.life -= dt;
    if (this.life <= 0) { this.node.destroy(); return; }
    const p = this.node.position;
    this.node.setPosition(p.x + this.dir.x * this.speed * dt, p.y + this.dir.y * this.speed * dt, 0);
    if (this.player && Vec3.distance(this.node.position, this.player.position) < 30) {
      const pc = this.player.getComponent('PlayerController') as any;
      if (pc) pc.takeDamage(this.dmg);
      this.node.destroy();
    }
  }
}

/** 猴山猴王（单阶段）：投掷/冲锋/召唤三技能轮换 */
@ccclass('BossMonkey')
export class BossMonkey extends Component {
  @property maxHp = 1000;
  hp = 1000;
  player: Node | null = null;
  spawner: any = null;
  bulletRoot: Node | null = null;
  onDie: () => void = () => {};

  private timer = 2;
  private state = 'idle';
  private chargeDir = new Vec2(0, -1);
  private chargeTime = 0;

  onLoad() {
    const g = this.node.getComponent(Graphics);
    if (g) { g.clear(); g.fillColor = new Color(200, 60, 40); g.circle(0, 0, 60); g.fill(); }
  }

  update(dt: number) {
    if (!this.player) return;
    this.timer -= dt;
    if (this.state === 'charge') {
      this.chargeTime -= dt;
      const p = this.node.position;
      this.node.setPosition(p.x + this.chargeDir.x * 320 * dt, p.y + this.chargeDir.y * 320 * dt, 0);
      if (this.chargeTime <= 0) { this.state = 'idle'; this.timer = 1.2; }
      return;
    }
    if (this.timer <= 0) this.nextAction();
  }

  private nextAction() {
    const acts = ['throw', 'charge', 'summon'];
    this.state = acts[Math.floor(Math.random() * acts.length)];
    if (this.state === 'throw') this.doThrow();
    else if (this.state === 'charge') this.doCharge();
    else if (this.state === 'summon') this.doSummon();
    this.timer = 2.5;
  }

  private doThrow() {
    if (!this.player) return;
    for (let i = -1; i <= 1; i++) {
      const base = new Vec2(this.player.position.x - this.node.position.x, this.player.position.y - this.node.position.y).normalize();
      const rad = Math.atan2(base.y, base.x) + i * 0.25;
      const dir = new Vec2(Math.cos(rad), Math.sin(rad));
      const b = new Node('Banana');
      b.setPosition(this.node.position.x, this.node.position.y + 30, 0);
      const g = b.addComponent(Graphics);
      g.fillColor = new Color(240, 200, 60);
      g.circle(0, 0, 14);
      g.fill();
      const target = this.bulletRoot ?? this.node.parent;
      if (target) target.addChild(b);
      b.addComponent(Banana).init(dir, 10, this.player, target ?? this.node);
    }
  }

  private doCharge() {
    if (!this.player) return;
    const dx = this.player.position.x - this.node.position.x;
    const dy = this.player.position.y - this.node.position.y;
    const len = Math.hypot(dx, dy) || 1;
    this.chargeDir.set(dx / len, dy / len);
    this.chargeTime = 0.6;
  }

  private doSummon() {
    if (this.spawner?.spawnSome) this.spawner.spawnSome(3);
  }

  takeDamage(v: number) {
    this.hp -= v;
    if (this.hp <= 0) { this.hp = 0; this.onDie(); this.node.active = false; }
  }
}
