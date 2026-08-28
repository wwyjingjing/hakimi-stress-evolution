import { _decorator, Component, Node, Vec2, Vec3 } from 'cc';
const { ccclass } = _decorator;

/** 复合弓箭：直线飞行 + 与敌人圆心距离碰撞 */
@ccclass('Arrow')
export class Arrow extends Component {
  dmg = 50;
  speed = 800;
  dir = new Vec2(0, 1);
  enemyRoot: Node | null = null;

  init(dmg: number, speed: number, player: Node) {
    this.dmg = dmg;
    this.speed = speed;
    const pc = player.getComponent('PlayerController');
    if (pc) this.dir = pc.facing.clone();
    this.enemyRoot = player.parent?.getChildByName('EnemyRoot') ?? null;
    this.scheduleOnce(() => { this.node.destroy(); }, 1.6);
  }

  update(dt: number) {
    const p = this.node.position;
    this.node.setPosition(p.x + this.dir.x * this.speed * dt, p.y + this.dir.y * this.speed * dt, 0);
    const root = this.enemyRoot;
    if (!root) return;
    for (const e of root.children) {
      if (!e.active) continue;
      const c = e.getComponent('Enemy');
      if (!c) continue;
      if (Vec3.distance(e.worldPosition, this.node.worldPosition) <= c.radius + 12) {
        c.takeDamage(this.dmg);
        this.node.destroy();
        return;
      }
    }
  }
}
