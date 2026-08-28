# 《哈基米：万物皆可应激》游戏项目

> 一只喝了「蜂蜜水」的橘猫哈基米，在大爱猫时代的怪物潮里生存 20 分钟。战斗会让你应激——飞机耳、瞳孔放大、圆头、棘背龙形态、老吴战吼。越应激越强，也越脆。

## 项目简介

一只喝了「蜂蜜水」的橘猫哈基米，在大爱猫时代的怪物潮里生存 20 分钟。战斗会让你应激——飞机耳、瞳孔放大、圆头、棘背龙形态、老吴战吼。越应激越强，也越脆。基于「哈基米知识库」全部梗源的割草生存肉鸽。

### 核心特色

- **应激系统**：战斗积累应激值，满值进入应激模式（承伤 +30%，输出 ×1.3）
- **技能双层结构**：基础版/应激版，应激版数值 +30%
- **随机三选一**：10 种升级池 + 双稀有度（伤害/射速/多重箭/血量/回血/移速/应激上限/冷静/蜜量/拾取范围）
- **万物皆可应激**：敌人狂暴但受击易伤 +30%
- **Bilibili TOY**：H5 即点即玩，当前线上为 link-only 不公开测试版

## 当前状态（2026-08-28）

| 项 | 值 |
|---|---|
| 本地可玩版 | `web-demo/index.html`（**v0.3**，浏览器直接打开即玩，无需引擎） |
| TOY 线上版 | v0.2.1（published，link-only）→ https://www.bilibili.com/toy/hachimi-stress-demo/index.html |
| 引擎正式版 | `cocos-starter/`（Cocos Creator 3.x 骨架，**尚未在编辑器验证**） |
| 数值模拟 | `logic-sim/`（21 断言全绿，千局模拟默认档存活率≈56-58%） |
| 待交接 | **先看《交接文档-给下一个AGENT.md》** |

## 技术栈

- 游戏引擎：Cocos Creator 3.x（H5 / Canvas 2D）
- 目标平台：移动端 H5（Bilibili TOY），720×1280，30fps，中低端手机
- 开发语言：TypeScript（Cocos）/ 原生 JS（web-demo）/ Node（logic-sim）

## 目录结构

```
哈基米-生存进化/
├── 交接文档-给下一个AGENT.md   # ⭐ 新 Agent 必读
├── GDD.md / 数值对照表.md       # 主设计 + 数值
├── 规则表-三选一与成长.md / 规则表-时间轴与被动.md
├── 表现层规格.md / 内容与叙事.md / 技术与排期.md
├── 开发-第1周开工包.md / 测试指南.md / 文档索引.md
├── web-demo/index.html          # 本地可玩 v0.3（首选体验）
├── cocos-starter/               # Cocos Creator 骨架（16 TS + 4 JSON）
├── logic-sim/                   # Node 规则验算 + 千局模拟
├── 发布记录.md                  # TOY 发布状态与命令
├── .toy-skill/                  # TOY 发布技能（SKILL.md/toy_doctor.py/封面脚本）
├── poster.png                   # TOY 封面
└── README.md
```

## 快速开始

### 本地试玩（无需任何环境）

```bash
cd web-demo
python -m http.server 8080      # 手机同 WiFi 访问 http://<IP>:8080/
# 或桌面直接双击 web-demo/index.html
```

### 数值模拟

```bash
cd logic-sim
node test.mjs            # 21 条规则断言
node simulate.mjs 500    # 千局模拟（DPS/MELEE/DODGE 环境变量可调）
```

### Cocos 正式版（cocos-starter）

1. Cocos Creator 3.8.x 新建 Empty(2D) 项目
2. 把 `cocos-starter/assets/` 合并覆盖进项目
3. 按 `cocos-starter/README.md` 搭场景、绑引用、构建 Mobile Web

## 玩法要点

- 单局 5 分钟（垂直切片）/ 目标 20 分钟（完整版）
- 应激：击杀+2、受伤+15、被包围+1；模式内衰减翻倍，低于上限自动退出
- BOSS：120 秒猴山猴王（香蕉弹/冲锋/召唤），击杀或撑到 300 秒结算
- 结算：哈基米德公式「血量% + 领养进度% = 100%」

## 发布（TOY）

- **铁律：先本地测，用户明确说「可以发」才发布；发布要预览→确认→`--yes`**
- 流程详见《发布记录.md》与 `.toy-skill/skills/toy/SKILL.md`

## 环境注意事项

- 本机 npm/git 配了代理 `127.0.0.1:7897`：代理不开时 npm 装包会失败、GitHub push 会被墙；npm 可用临时删代理配置（registry 直连可达），git push 必须开代理。
- github.com 被墙，拉 GitHub 内容用 api.github.com 或 cdn.jsdelivr.net。

## 项目仓库

- GitHub：https://github.com/wwyjingjing/hakimi-stress-evolution（私有）

> 哈基米 = 应激 + 哈气 ｜ 梗源：哈基米知识库
