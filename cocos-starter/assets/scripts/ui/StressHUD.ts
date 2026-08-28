import { _decorator, Component, Node, Label, ProgressBar } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('StressHUD')
export class StressHUD extends Component {
  @property(ProgressBar) bar: ProgressBar | null = null;
  @property(Label) icon: Label | null = null;
  private icons = ['正常', '飞机耳', '圆头', '棘背龙', '老吴'];

  refresh(v: number, max: number) {
    if (this.bar) this.bar.progress = Math.max(0, Math.min(1, v / max));
    if (this.icon) {
      const idx = Math.min(4, Math.floor((v / max) * 5));
      this.icon.string = this.icons[idx];
    }
  }
}
