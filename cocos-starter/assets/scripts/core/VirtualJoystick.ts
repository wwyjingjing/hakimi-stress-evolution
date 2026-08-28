import { _decorator, Component, Node, EventTouch, UITransform, Vec3, Vec2 } from 'cc';
const { ccclass, property } = _decorator;

/** 左半屏虚拟摇杆：挂在控制区节点上，Base/Knob 为子节点 */
@ccclass('VirtualJoystick')
export class VirtualJoystick extends Component {
  @property(Node) baseNode: Node | null = null;
  @property(Node) knobNode: Node | null = null;
  @property radius = 120;

  /** 归一化输出轴（-1..1），主逻辑每帧读取 */
  axis: Vec2 = new Vec2(0, 0);

  private ui: UITransform | null = null;
  private origin = new Vec3();
  private active = false;

  onLoad() {
    this.ui = this.node.getComponent(UITransform);
    this.node.on(Node.EventType.TOUCH_START, this.onStart, this);
    this.node.on(Node.EventType.TOUCH_MOVE, this.onMove, this);
    this.node.on(Node.EventType.TOUCH_END, this.onEnd, this);
    this.node.on(Node.EventType.TOUCH_CANCEL, this.onEnd, this);
    if (this.baseNode) this.baseNode.active = false;
  }

  private localPos(e: EventTouch): Vec3 {
    const p = e.getUILocation();
    return this.ui ? this.ui.convertToNodeSpaceAR(new Vec3(p.x, p.y, 0)) : new Vec3();
  }

  private onStart(e: EventTouch) {
    if (!this.baseNode || !this.knobNode) return;
    this.active = true;
    this.origin = this.localPos(e);
    this.baseNode.active = true;
    this.baseNode.setPosition(this.origin);
    this.onMove(e);
  }

  private onMove(e: EventTouch) {
    if (!this.active || !this.knobNode) return;
    const cur = this.localPos(e);
    const dx = cur.x - this.origin.x;
    const dy = cur.y - this.origin.y;
    const len = Math.hypot(dx, dy);
    const clamp = Math.min(len, this.radius);
    const nx = len > 0 ? dx / len : 0;
    const ny = len > 0 ? dy / len : 0;
    this.knobNode.setPosition(nx * clamp, ny * clamp, 0);
    this.axis.set(nx * (clamp / this.radius), ny * (clamp / this.radius));
  }

  private onEnd() {
    this.active = false;
    this.axis.set(0, 0);
    if (this.knobNode) this.knobNode.setPosition(0, 0, 0);
    if (this.baseNode) this.baseNode.active = false;
  }
}
