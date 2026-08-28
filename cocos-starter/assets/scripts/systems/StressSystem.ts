import { _decorator, Component } from 'cc';
import { loadJson, StressData } from '../data/DataLoader';
const { ccclass } = _decorator;

/** 应激简版：满值进模式；承伤 ×(1+penalty)，输出 ×(1+bonus)；衰减翻倍 */
@ccclass('StressSystem')
export class StressSystem extends Component {
  value = 0;
  mode = false;
  data: StressData | null = null;
  onModeChange: (on: boolean) => void = () => {};

  /** 三选一「应激系」可增加上限 */
  maxBonus = 0;

  onLoad() {
    loadJson<StressData>('stress').then(d => {
      this.data = d;
    }).catch(e => console.warn('stress.json 加载失败', e));
  }

  surrounded = false;

  update(dt: number) {
    if (!this.data) return;
    const gain = this.surrounded ? this.data.surround : 0;
    const drain = this.mode ? this.data.modeDecay : this.data.decay;
    this.add((gain - drain) * dt);
  }

  addKill() { if (this.data) this.add(this.data.kill); }
  addHurt() { if (this.data) this.add(this.data.hurt); }
  increaseMax(n: number) { this.maxBonus += n; }

  effectiveMax(): number { return (this.data?.max ?? 100) + this.maxBonus; }

  damageTakenMult(): number { return this.data && this.mode ? 1 + this.data.penalty : 1; }
  outputMult(): number { return this.data && this.mode ? 1 + this.data.bonus : 1; }

  private add(v: number) {
    if (!this.data) return;
    const max = this.effectiveMax();
    this.value = Math.max(0, Math.min(max, this.value + v));
    const m = this.value >= max;
    if (m !== this.mode) { this.mode = m; this.onModeChange(m); }
  }
}
