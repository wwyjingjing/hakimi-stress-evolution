import { Node, instantiate, Prefab } from 'cc';

/** 极简对象池：出栈/归还，空则实例化 */
export class ObjectPool {
  private pool: Node[] = [];

  constructor(private prefab: Prefab, initSize = 16) {
    for (let i = 0; i < initSize; i++) {
      const n = instantiate(prefab);
      n.active = false;
      this.pool.push(n);
    }
  }

  get(): Node {
    let n = this.pool.pop();
    if (!n) n = instantiate(this.prefab);
    n.active = true;
    return n;
  }

  release(n: Node): void {
    n.active = false;
    this.pool.push(n);
  }
}
