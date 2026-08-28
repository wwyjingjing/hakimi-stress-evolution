import { _decorator, Component, Node, Label, ProgressBar, Prefab, instantiate, Vec3, director } from 'cc';
import { GameConfig } from './GameConfig';
import { GameState } from './game/GameState';
import { PlayerController } from './game/PlayerController';
import { WeaponController } from './game/WeaponController';
import { EnemySpawner } from './game/EnemySpawner';
import { StressSystem } from './systems/StressSystem';
import { StressHUD } from './ui/StressHUD';
import { UpgradeUI } from './ui/UpgradeUI';
import { BossMonkey } from './game/BossMonkey';
import { HoneyDrop } from './game/HoneyDrop';
import { ObjectPool } from './core/ObjectPool';
const { ccclass, property } = _decorator;

@ccclass('Main')
export class Main extends Component {
  @property(Node) player: Node | null = null;
  @property(Node) enemyRoot: Node | null = null;
  @property(Node) bossRoot: Node | null = null;
  @property(Node) bulletRoot: Node | null = null;
  @property(Node) honeyLayer: Node | null = null;
  @property(Node) hud: Node | null = null;
  @property(Node) resultPanel: Node | null = null;
  @property(Label) resultLabel: Label | null = null;
  @property(Label) timerLabel: Label | null = null;
  @property(Label) honeyLabel: Label | null = null;
  @property(Label) levelLabel: Label | null = null;
  @property(ProgressBar) hpBar: ProgressBar | null = null;
  @property(UpgradeUI) upgradeUI: UpgradeUI | null = null;
  @property(Prefab) bossPrefab: Prefab | null = null;
  @property(Prefab) honeyPrefab: Prefab | null = null;
  @property(Prefab) enemyPrefab: Prefab | null = null;

  private stress: StressSystem | null = null;
  private state: GameState | null = null;
  private hudComp: StressHUD | null = null;
  private spawner: EnemySpawner | null = null;
  private pc: PlayerController | null = null;
  private honeyPool: ObjectPool | null = null;
  private elapsed = 0;
  private ended = false;
  private bossSpawned = false;

  onLoad() {
    this.pc = this.player?.getComponent(PlayerController) ?? null;
    this.stress = this.node.addComponent(StressSystem);
    this.state = this.node.addComponent(GameState);

    if (this.pc) { this.pc.stress = this.stress; this.pc.onDie = () => this.endRun(false); }

    const wc = this.player?.getComponent(WeaponController);
    if (wc) { wc.stress = this.stress; wc.player = this.player; wc.enemyRoot = this.enemyRoot; }

    this.spawner = this.node.getComponent(EnemySpawner);
    if (this.spawner) {
      this.spawner.player = this.player;
      this.spawner.root = this.enemyRoot;
      this.spawner.stress = this.stress;
      this.spawner.enemyPrefab = this.enemyPrefab;
      this.spawner.onKill = (pos: Vec3) => this.honeyAt(pos);
      this.spawner.onContact = (dmg: number) => this.pc?.takeDamage(dmg);
    }

    if (this.hud) this.hudComp = this.hud.getComponent(StressHUD);
    if (this.resultPanel) this.resultPanel.active = false;
    if (this.upgradeUI) {
      if (this.upgradeUI.node) this.upgradeUI.node.active = false;
      this.upgradeUI.onPick = (kind: string) => this.onPickUpgrade(kind);
    }
    if (this.honeyPrefab && this.honeyLayer) this.honeyPool = new ObjectPool(this.honeyPrefab, 40);

    // 局内资源回调：蜜条/等级
    this.state.onHoneyChange = (honey: number, need: number) => {
      if (this.honeyLabel) this.honeyLabel.string = '蜜 ' + honey + '/' + need;
    };
    this.state.onLevelUp = () => this.openUpgrade();
  }

  update(dt: number) {
    if (this.ended) return;
    this.elapsed += dt;
    if (this.spawner) this.spawner.elapsed = this.elapsed;

    const left = Math.max(0, GameConfig.SLICE_DURATION - this.elapsed);
    if (this.timerLabel) this.timerLabel.string = Math.ceil(left).toString();
    if (this.levelLabel && this.state) this.levelLabel.string = 'Lv.' + this.state.level;
    if (this.hpBar && this.pc) this.hpBar.progress = Math.max(0, Math.min(1, this.pc.hp / this.pc.hpMax));
    if (this.hudComp && this.stress) {
      this.hudComp.refresh(this.stress.value, this.stress.effectiveMax());
      this.stress.surrounded = this.spawner ? this.enemyNearby() : false;
    }

    // 2 分钟刷猴王
    if (!this.bossSpawned && this.elapsed > 120 && this.bossRoot && this.bossPrefab) {
      this.bossSpawned = true;
      const boss = instantiate(this.bossPrefab);
      boss.setPosition(0, 420, 0);
      this.bossRoot.addChild(boss);
      const b = boss.getComponent(BossMonkey);
      if (b) { b.player = this.player; b.spawner = this.spawner; b.bulletRoot = this.bulletRoot ?? this.bossRoot; b.onDie = () => this.endRun(true); }
    }

    if (left <= 0) this.endRun(true);
  }

  private enemyNearby(): boolean {
    if (!this.enemyRoot || !this.player) return false;
    let c = 0;
    for (const e of this.enemyRoot.children) {
      if (!e.active) continue;
      if (Vec3.distance(e.position, this.player.position) < 160) c++;
      if (c >= 3) return true;
    }
    return false;
  }

  private honeyAt(pos: Vec3) {
    if (!this.honeyPool || !this.player) return;
    const h = this.honeyPool.get();
    h.setPosition(pos);
    this.honeyLayer?.addChild(h);
    const comp = h.getComponent(HoneyDrop) ?? h.addComponent(HoneyDrop);
    comp.init(2, this.player, this.honeyPool, (v: number) => this.state?.addHoney(v));
  }

  private openUpgrade() {
    if (!this.upgradeUI || !this.state) return;
    const pool = [
      { kind: 'dmg', name: '猫爪打磨', desc: '伤害 +15%' },
      { kind: 'hp', name: '蜂蜜补给', desc: '血量上限 +15' },
      { kind: 'speed', name: '不安踱步', desc: '移速 +10%' },
    ];
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    this.upgradeUI.show(shuffled);
  }

  private onPickUpgrade(kind: string) {
    this.pc?.applyUpgrade(kind);
    this.state?.resume();
  }

  private endRun(win: boolean) {
    if (this.ended) return;
    this.ended = true;
    if (this.state?.paused) { director.resume(); this.state.paused = false; }
    const hpPct = Math.max(0, (this.pc?.hp ?? 0) / GameConfig.PLAYER_HP);
    const adopt = Math.round((1 - hpPct) * 100);
    if (this.resultLabel) {
      this.resultLabel.string = (win ? '胜' : '败') + ' — 血量 ' + Math.round(hpPct * 100) + '% + 领养进度 ' + adopt + '% = 100%';
    }
    if (this.resultPanel) this.resultPanel.active = true;
  }
}
