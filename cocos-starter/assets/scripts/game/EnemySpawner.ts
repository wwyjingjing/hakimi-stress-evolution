import { _decorator, Component, Node, Prefab } from 'cc';
import { GameConfig } from '../GameConfig';
import { loadJson, EnemyData } from '../data/DataLoader';
import { ObjectPool } from '../core/ObjectPool';
import { Enemy } from './Enemy';
import { Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('EnemySpawner')
export class EnemySpawner extends Component {
  @property(Prefab) enemyPrefab: Prefab | null = null;
  @property(Node) player: Node | null = null;
  @property(Node) root: Node | null = null;
  stress: any = null;
  elapsed = 0;
  /** 击杀回调：Main 用来掉蜜珠 (pos) */
  onKill: ((pos: Vec3) => void) | null = null;

  private pools: Map<string, ObjectPool> = new Map();
  private data: EnemyData[] = [];
  private spawnTimer = 0;

  onLoad() {
    loadJson<{ enemies: EnemyData[] }>('enemies').then(d => {
      this.data = d.enemies;
    }).catch(e => console.warn('enemies.json 加载失败', e));
  }

  update(dt: number) {
    if (!this.root || !this.enemyPrefab) return;
    const count = this.root.children.length;
    if (count >= GameConfig.MAX_ENEMIES) return;
    this.spawnTimer -= dt;
    const interval = Math.max(0.4, 1.0 - (this.elapsed / 300) * 0.6); // 1.0s → 0.4s
    if (this.spawnTimer > 0) return;
    this.spawnTimer = interval;
    this.spawnSome(this.waveSize());
  }

  /** 波次规模：1 分钟 1 只 → 5 分钟封顶 6 只/次 */
  private waveSize(): number {
    return Math.min(6, 1 + Math.floor(this.elapsed / 50));
  }

  spawnSome(n: number) {
    for (let i = 0; i < n; i++) this.spawnOne();
  }

  spawnOne() {
    if (!this.data.length || !this.root || !this.player || !this.enemyPrefab) return;
    const d = this.data[Math.floor(Math.random() * Math.min(3, this.data.length))];
    let pool = this.pools.get(d.id);
    if (!pool) pool = new ObjectPool(this.enemyPrefab!, 30);
    const node = pool.get();
    this.root.addChild(node);
    let c = node.getComponent(Enemy);
    if (!c) c = node.addComponent(Enemy);
    c.init(d, this.player, pool, this.stress, this.onKill ?? (() => {}), this.onContact ?? (() => {}));
  }
  onContact: ((dmg: number) => void) | null = null;
}
