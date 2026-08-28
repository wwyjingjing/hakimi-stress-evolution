import { _decorator, Component } from 'cc';
import { director } from 'cc';
const { ccclass } = _decorator;

/** 局内资源/升级状态：蜜值 + 等级 + 三选一触发 */
@ccclass('GameState')
export class GameState extends Component {
  honey = 0;
  level = 1;
  paused = false;

  onLevelUp: (level: number) => void = () => {};
  onHoneyChange: (honey: number, need: number) => void = () => {};

  expNeed(): number {
    return Math.round(10 * Math.pow(this.level, 1.5)); // 需求 = 10×n^1.5（可调）
  }

  /** 拾取蜜珠（数值表：杂兵 1~5，此处 2/珠） */
  addHoney(v: number) {
    if (this.paused) return;
    this.honey += v;
    let need = this.expNeed();
    if (this.honey >= need) {
      this.honey -= need;
      this.level += 1;
      this.openUpgrade();
    }
    this.onHoneyChange(this.honey, this.expNeed());
  }

  /** 三选一：暂停游戏 + 打开升级 UI */
  private openUpgrade() {
    this.paused = true;
    director.pause();
    this.onLevelUp(this.level);
  }

  /** 选择完成：恢复游戏 */
  resume() {
    this.paused = false;
    director.resume();
  }
}
