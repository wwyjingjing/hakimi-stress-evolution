import { _decorator, Component, Node, Vec3 } from 'cc';
const { ccclass } = _decorator;

/** 蜜珠：飘向玩家，拾取 +2 蜜（可进对象池复用） */
@ccclass('HoneyDrop')
export class HoneyDrop extends Component {
  value = 2;
  player: Node | null = null;
  onCollect: (v: number) => void = () => {};
  private pool: any = null;
  private life = 0;

  init(value: number, player: Node, pool: any, onCollect: (v: number) => void) {
    this.value = value;
    this.player = player;
    this.pool = pool;
    this.onCollect = onCollect;
    this.life = 10; // 10s 未拾取消失
  }

  update(dt: number) {
    this.life -= dt;
    if (this.life <= 0) { this.release(); return; }
    if (!this.player) return;
    const me = this.node.position;
    const p = this.player.position;
    const d = Vec3.distance(me, p);
    if (d < 40) {
      this.onCollect(this.value);
      this.release();
      return;
    }
    if (d < 200) { // 靠近后自动吸附
      const k = 240 * dt;
      this.node.setPosition(me.x + (p.x - me.x) * k, me.y + (p.y - me.y) * k, 0);
    }
  }

  private release() {
    if (this.pool) this.pool.release(this.node);
    else this.node.active = false;
  }
}
