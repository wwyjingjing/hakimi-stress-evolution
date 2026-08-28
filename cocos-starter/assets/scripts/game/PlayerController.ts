import { _decorator, Component, Node, Vec2 } from 'cc';
import { GameConfig } from '../GameConfig';
import { StressSystem } from '../systems/StressSystem';
import { VirtualJoystick } from '../core/VirtualJoystick';
const { ccclass, property } = _decorator;

@ccclass('PlayerController')
export class PlayerController extends Component {
  @property(Node) joystickZone: Node | null = null;
  hp = GameConfig.PLAYER_HP;
  hpMax = GameConfig.PLAYER_HP;
  dmgMult = 1;      // 三选一伤害加成
  speedMult = 1;    // 三选一移速加成
  facing: Vec2 = new Vec2(0, 1);
  stress: StressSystem | null = null;

  private joy: VirtualJoystick | null = null;

  onLoad() {
    if (this.joystickZone) this.joy = this.joystickZone.getComponent(VirtualJoystick);
  }

  update(dt: number) {
    if (!this.joy) return;
    const a = this.joy.axis;
    if (a.x !== 0 || a.y !== 0) {
      const len = Math.hypot(a.x, a.y);
      if (len > 0) this.facing.set(a.x / len, a.y / len);
      const mode = this.stress && this.stress.mode ? 1.1 : 1; // 应激模式移速 +10%
      const speed = GameConfig.PLAYER_SPEED * this.speedMult * mode;
      const p = this.node.position;
      this.node.setPosition(p.x + a.x * speed * dt, p.y + a.y * speed * dt, 0);
    }
  }

  /** 受伤：承伤 ×(1+30% 应激)，受伤 +15 应激 */
  takeDamage(v: number) {
    const mult = this.stress ? this.stress.damageTakenMult() : 1;
    this.hp -= v * mult;
    this.stress?.addHurt();
    if (this.hp <= 0) { this.hp = 0; this.onDie(); }
  }

  applyUpgrade(kind: string) {
    if (kind === 'dmg') this.dmgMult += 0.15;
    else if (kind === 'hp') { this.hpMax += 15; this.hp = Math.min(this.hpMax, this.hp + 15); }
    else if (kind === 'speed') this.speedMult += 0.10;
  }

  onDie: () => void = () => {};
}
