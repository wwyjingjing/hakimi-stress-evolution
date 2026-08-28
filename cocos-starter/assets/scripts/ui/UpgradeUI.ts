import { _decorator, Component, Node, Label, director } from 'cc';
const { ccclass, property } = _decorator;

/** 升级三选一（占位）：三个选项标签，点击生效并恢复游戏 */
@ccclass('UpgradeUI')
export class UpgradeUI extends Component {
  @property(Label) optA: Label | null = null;
  @property(Label) optB: Label | null = null;
  @property(Label) optC: Label | null = null;

  onPick: (kind: string) => void = () => {};

  private pool: string[] = [];
  private nodesReady = false;

  show(options: { kind: string; name: string; desc: string }[]) {
    this.pool = options.map(o => o.kind);
    const labels = [this.optA, this.optB, this.optC];
    options.forEach((o, i) => {
      if (labels[i]) labels[i]!.string = o.name + '\n' + o.desc;
    });
    this.node.active = true;
  }

  private choose(i: number) {
    if (!this.pool[i]) return;
    const kind = this.pool[i];
    this.node.active = false;
    this.onPick(kind);
  }

  onOptionA() { this.choose(0); }
  onOptionB() { this.choose(1); }
  onOptionC() { this.choose(2); }
}
