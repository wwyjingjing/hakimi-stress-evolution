import { _decorator, Component, Node, Prefab, instantiate, Vec3 } from 'cc';
import { StressSystem } from '../systems/StressSystem';
const { ccclass, property } = _decorator;

/** 武器简版：数据线（近战 12×3）+ 复合弓（自动 50/箭，1s CD） */
@ccclass('WeaponController')
export class WeaponController extends Component {
  @property(Prefab) arrowPrefab: Prefab | null = null;
  @property meleeDmg = 12;
  @property rangedDmg = 50;
  @property shootCd = 1.0;
  @property meleeRange = 90;
  stress: StressSystem | null = null;
  player: Node | null = null;
  enemyRoot: Node | null = null;
  private cd = 0;

  update(dt: number) {
    this.cd -= dt;
    if (this.cd <= 0) {
      this.shootArrow();
      this.cd = this.shootCd;
    }
  }

  /** 攻击键：数据线近战挥击（本切片里对范围敌人造成 12 伤） */
  onAttackPressed() {
    const mult = (this.stress ? this.stress.outputMult() : 1) * this.playerDmgMult();
    const list = this.enemyRoot ? this.enemyRoot.children : [];
    for (const e of list) {
      if (!e.active) continue;
      const c = e.getComponent('Enemy');
      if (!c) continue;
      if (Vec3.distance(e.worldPosition, this.node.worldPosition) <= this.meleeRange) {
        c.takeDamage(this.meleeDmg * mult);
      }
    }
  }

  private shootArrow() {
    if (!this.arrowPrefab || !this.player) return;
    const mult = (this.stress ? this.stress.outputMult() : 1) * this.playerDmgMult();
    const arrow = instantiate(this.arrowPrefab);
    arrow.setPosition(this.node.worldPosition);
    this.node.parent?.addChild(arrow);
    const comp = arrow.getComponent('Arrow') as any;
    if (comp) comp.init(this.rangedDmg * mult, 800, this.player);
  }

  private playerDmgMult(): number {
    const pc = this.player?.getComponent('PlayerController') as any;
    return pc?.dmgMult ?? 1;
  }
}
