# cocos-starter — Cocos Creator 3.x 原型骨架（第 1 周 · v0.2 可玩版）

> 对应《开发-第1周开工包.md》。共 16 个 TS 脚本 + 4 个数据 JSON。在 v0.1「能走能打」之上补完核心闭环：
> 接触伤害 / 蜜珠掉落 / 升级三选一 / 敌人应激狂暴 / 波次缩放 / 猴王三技能。
> API 按 Cocos Creator 3.8 编写；数值均为占位（可调）。

## 文件结构

```
assets/
├── scripts/
│   ├── Main.ts                  # 装配：计时/蜜珠/升级/暂停/结算
│   ├── GameConfig.ts            # 全局占位常量
│   ├── core/
│   │   ├── VirtualJoystick.ts   # 虚拟摇杆
│   │   └── ObjectPool.ts        # 对象池
│   ├── data/DataLoader.ts       # resources.load JSON 封装
│   ├── game/
│   │   ├── GameState.ts         # 蜜值/等级/暂停/升级触发
│   │   ├── PlayerController.ts  # 移动/受伤/升级加成
│   │   ├── WeaponController.ts  # 数据线+复合弓
│   │   ├── Arrow.ts             # 复合弓箭
│   │   ├── HoneyDrop.ts         # 蜜珠（吸附+拾取）
│   │   ├── Enemy.ts             # 追踪/接触伤害/应激狂暴(易伤+30%)
│   │   ├── EnemySpawner.ts      # 波次缩放+对象池
│   │   └── BossMonkey.ts        # 猴王（投掷/冲锋/召唤）+ Banana 香蕉弹
│   ├── systems/StressSystem.ts  # 应激条/模式/倍率/上限扩展
│   └── ui/
│       ├── StressHUD.ts         # 应激条+五档形态
│       └── UpgradeUI.ts         # 升级三选一弹窗
└── resources/data/
    ├── weapons.json             # 数据线/复合弓
    ├── enemies.json             # 奶猫/街猫/小猴
    ├── stress.json              # 应激常量
    └── evolutions.json          # 牢财线
```

## 使用方法

1. Cocos Creator 3.8.x 新建 Empty(2D) 项目，把本目录 `assets/` 合并覆盖进项目。
2. 场景搭建（Canvas 720×1280，SHOW_ALL）：

```
Canvas
├── Background          // 纯色（蜂蜜草原底色）
├── EnemyRoot           // 空节点（敌人父级）
├── BossRoot            // 空节点（猴王父级，也是香蕉弹父层）
├── HoneyLayer          // 空节点（蜜珠父层）
├── Player              // 圆形占位（Graphics 橘色圆）→ PlayerController + WeaponController
├── JoystickZone        // 左半屏节点 → VirtualJoystick（子节点 Base/Knob）
├── AttackZone          // 右下按钮 → TOUCH_END 调 WeaponController.onAttackPressed
├── ArrowLayer          // 空节点（箭父层，可选：不填则箭进 Player 父层）
├── HUD
│   ├── StressBar       // ProgressBar
│   ├── StressIcon      // Label（正常→飞机耳→圆头→棘背龙→老吴）
│   ├── HpBar           // ProgressBar（角色血条）
│   ├── HoneyLabel      // Label（蜜 x/需求）
│   ├── LevelLabel      // Label（Lv.x）
│   └── TimerLabel      // Label（倒计时）
├── UpgradePanel        // 默认隐藏 → UpgradeUI（子节点 optA/optB/optC 三个 Label）
└── Main                // 挂 Main.ts + EnemySpawner.ts，绑定引用
```

3. Inspector 引用绑定：

- **Main**：player / enemyRoot / bossRoot / bulletRoot（可指 BossRoot）/ honeyLayer / hud / resultPanel / resultLabel / timerLabel / honeyLabel / levelLabel / hpBar / upgradeUI / bossPrefab（猴王预制体）/ honeyPrefab（蜜珠预制体）/ enemyPrefab（敌人预制体）
- **Player**：joystickZone；WeaponController.arrowPrefab → 箭预制体
- **JoystickZone**：baseNode / knobNode → Base / Knob
- **HUD**：StressHUD.bar / StressHUD.icon
- **UpgradePanel**：UpgradeUI.optA/B/C → 三个 Label；每个 Label 节点挂 Button 或直接在节点事件绑定 onOptionA/B/C
- **EnemySpawner**（挂 Main 上）：enemyPrefab 也可在此绑定（Main 会覆盖）

4. 预制体要求：
   - 敌人预制体：挂 Enemy.ts（Graphics 画圆，敌人被电击狂暴自动变红）
   - 箭/蜜珠/猴王预制体：分别挂 Arrow.ts / HoneyDrop.ts / BossMonkey.ts
5. 构建 **Mobile Web** → 竖屏 720×1280 → 真机测试。

## v0.2 玩法闭环说明

- 击杀敌人 → 掉蜜珠 → 拾取攒蜜 → 满需求升级 → **三选一**（伤害/血量/移速）→ 暂停恢复
- 应激条满 100 → 应激模式：输出 ×1.3、承伤 ×1.3、移速 +10%，衰减翻倍
- 敌人被打也会应激（每点伤害 +0.2 应激值）→ 狂暴：速度 +20%、受击易伤 +30%、变红
- 120 秒刷出猴山猴王：香蕉弹×3 / 冲锋 / 召唤 3 小猴，击杀或撑到 300 秒结算
- 结算：哈基米德公式「血量% + 领养进度% = 100%」

## 已知简化（后续周次补）

- 三选一池只有 3 项固定加成，未接 weapons/evolutions JSON
- 复合弓无索敌（朝向直线射）
- UpgradeUI 用 director.pause 暂停，未做 5 秒倒计时
- 敌人应激狂暴无时间限制（狂暴后持续到死）
