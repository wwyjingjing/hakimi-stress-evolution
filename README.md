# 《哈基米：万物皆可应激》游戏项目

> 一只喝了「蜂蜜水」的橘猫哈基米，在大爱猫时代的怪物潮里生存 20 分钟。战斗会让你应激——飞机耳、瞳孔放大、圆头、棘背龙形态、老吴战吼。越应激越强，也越脆。

## 项目简介

《哈基米：万物皆可应激》是一款基于「哈基米知识库」的割草生存游戏。玩家操控橘猫哈基米，在充满怪物的地图中战斗、收集蜂蜜、升级技能，并通过应激系统获得强大但危险的力量。

### 核心特色

- **应激系统**：战斗积累应激值，满值进入应激模式，获得强力技能但承伤增加
- **技能双层结构**：所有技能都有基础版和应激版，应激版数值提升30%
- **动态升级**：击杀敌人掉落蜜珠，升级时从三个选项中选择强化
- **Bilibili TOY平台**：面向年轻用户的H5互动内容，即点即玩

## 技术栈

- **游戏引擎**：Cocos Creator 3.x
- **渲染模式**：Canvas 2D
- **目标平台**：移动端H5（HTML5浏览器）
- **发布平台**：Bilibili TOY
- **开发语言**：TypeScript
- **目标设备**：中低端手机（Android 8.0+ / iOS 13+）
- **分辨率**：720×1280（自适应）
- **帧率目标**：30fps

## 项目结构

```
哈基米-生存进化/
├── cocos-starter/               # Cocos Creator 游戏项目
│   └── assets/                  # 游戏资源和脚本
│       ├── scripts/             # TypeScript 脚本
│       │   ├── Main.ts          # 主游戏逻辑
│       │   ├── GameConfig.ts    # 全局配置
│       │   ├── core/            # 核心系统
│       │   ├── game/            # 游戏逻辑
│       │   ├── systems/         # 应激系统
│       │   └── ui/              # UI界面
│       └── resources/data/      # 游戏数据JSON
├── logic-sim/                   # 逻辑模拟器（Node.js）
├── GDD.md                       # 游戏设计文档
├── 数值对照表.md                # 数值平衡表
├── 规则表-三选一与成长.md       # 升级系统规则
├── 规则表-时间轴与被动.md       # 时间轴和被动技能
├── 表现层规格.md                # UI和美术规格
├── 内容与叙事.md                # 剧情和成就系统
├── 技术与排期.md                # 技术方案和开发计划
├── 开发-第1周开工包.md          # 第一周开发任务
├── 文档索引.md                  # 文档目录
└── README.md                    # 本文件
```

## 快速开始

### 环境要求

- Cocos Creator 3.8.x 或更高版本
- Node.js 16.x 或更高版本（用于逻辑模拟器）
- 现代浏览器（Chrome 90+, Firefox 88+, Safari 14+, Edge 90+）

### 安装步骤

1. **克隆仓库**
   ```bash
   git clone https://github.com/your-username/hakimi-stress-evolution.git
   cd hakimi-stress-evolution
   ```

2. **打开Cocos Creator项目**
   - 启动 Cocos Creator 3.8.x
   - 选择「打开项目」→ 导航到 `cocos-starter` 目录
   - 等待项目导入完成

3. **场景搭建**
   - 新建 Empty(2D) 项目，将 `cocos-starter/assets/` 合并覆盖进项目
   - 按照 `cocos-starter/README.md` 中的场景层级搭建节点
   - 在 Inspector 中绑定所有引用关系

4. **运行游戏**
   - 在 Cocos Creator 中点击「预览」按钮
   - 选择「浏览器预览」→ Mobile Web
   - 或构建为 H5 版本发布到 Bilibili TOY

### 逻辑模拟器

逻辑模拟器用于测试游戏数值平衡：

```bash
cd logic-sim
node test.mjs          # 运行测试
node simulate.mjs      # 运行模拟
```

## 游戏玩法

### 核心循环

1. **选择初始角色**：选择哈基米本体和初始武器
2. **战斗收集**：在地图中战斗，击杀敌人掉落蜜珠
3. **升级选择**：蜜珠足够时升级，从三个选项中选择强化
4. **应激模式**：应激值满100时进入应激模式，获得强力技能
5. **BOSS战**：120秒后出现猴山猴王，击败或存活300秒获得胜利

### 应激系统

- **应激值积累**：击杀敌人+2，受伤+15，被包围+1
- **应激模式**：输出×1.3，承伤×1.3，移速+10%，衰减翻倍
- **五档形态**：正常→飞机耳→圆头→棘背龙→老吴战吼

### 技能系统

- **基础版**：随时可用的基础技能
- **应激版**：应激模式下解锁，数值提升30%，演出效果改变
- **升级选项**：伤害+15%，血量+15，移速+10%

## 文档说明

- **GDD.md**：完整的游戏设计文档，包含所有系统设计
- **数值对照表.md**：详细的数值平衡表
- **规则表-*.md**：具体的游戏规则实现
- **表现层规格.md**：UI设计和美术规格
- **技术与排期.md**：技术方案和开发计划

## 开发计划

项目采用8周迭代开发：

- **第1周**：基础移动、攻击、敌人系统
- **第2-3周**：应激系统、升级系统
- **第4-5周**：BOSS战、UI界面
- **第6-7周**：内容填充、数值平衡
- **第8周**：优化、测试、发布

## 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 联系方式

- 项目链接：https://github.com/your-username/hakimi-stress-evolution
- 问题反馈：[GitHub Issues](https://github.com/your-username/hakimi-stress-evolution/issues)

---

> 哈基米 = 应激 + 哈气 | 感谢「哈基米知识库」提供的所有梗源