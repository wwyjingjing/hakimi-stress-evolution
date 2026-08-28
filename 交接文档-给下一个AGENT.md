# 交接文档 — 给下一个 AGENT

> 项目：《哈基米：万物皆可应激》（类吸血鬼幸存者 · H5 割草肉鸽）
> 工作区：G:\大肥鱼\哈基米-生存进化
> 交接日期：2026-08-28 ｜ 梗源知识库：G:\workbuddy\2026-07-28-09-27-07\哈基米知识库.md（1769 行，游戏内所有进化/敌人/BOSS 均出自这里）

---

## 1. 项目一句话

一只喝了「蜂蜜水」的橘猫哈基米，在怪物潮里活 20 分钟；战斗积累**应激值**，满值进入应激模式（应激版技能数值 +30%，但**承伤 +30%**）；万物皆可应激（敌人狂暴但易伤 +30%）。目标平台：移动端 H5 / Bilibili TOY（Cocos Creator 3.x 正式版；目前有一个纯 Canvas 本地试玩版）。

## 2. 当前状态快照

| 项 | 状态 |
|---|---|
| **TOY 作品** | id=26714499637248，slug=hachimi-stress-demo，**已发布（published）**，visibility=LINK_ONLY（不公开，仅链接） |
| TOY 正式链接 | https://www.bilibili.com/toy/hachimi-stress-demo/index.html |
| TOY 线上版本 | v0.2.1（修复玩家钳制 + 敌人可见 + 封面） |
| v0.2.2 预览（未提交） | https://www.bilibili.com/toy/preview/preview_e2kToXpT/index.html（敌人数上限/互推/闪白/击杀计数） |
| **本地试玩版** | web-demo/index.html **v0.3**（随机升级池/受击反馈/固定摇杆/追踪弹，等用户测试反馈） |
| GitHub 仓库 | https://github.com/wwyjingjing/hakimi-stress-evolution（已初始化 + 2 commit，README/.gitignore 已建） |
| 测试链路 | logic-sim（21 条规则断言全绿 + 千局模拟默认档存活率≈56-58%） |

## 3. 设计基线（铁律，不可违背）

1. **应激值系统是核心**：玩家应激条满 → 应激模式：应激版技能全开（基础版 ×1.3），承伤 +30%；模式有时限（衰减 6/秒），低于上限退出（demo 已实现自动退出）。
2. **万物皆可应激**：敌人狂暴（速度×1.2、受击易伤 ×1.3、变红）；武器/被动/场景应激化是后续内容。
3. **技能双层结构**：所有能力分基础版/应激版，应激版数值高 30%，只乘一次（不逐层复乘）。
4. **歧化稀释**：同类加成累计超 50% 后新增收益减半（见 数值对照表.md §7）。
5. **全梗内容**：进化/敌人/BOSS 全部来自哈基米知识库；**喜剧化、无血腥**；敏感词（欧金金等）已列入过滤清单。
6. **占位符资产**：用户明确要求——目前所有视觉资产用几何占位符（圆/三角/豆豆眼），**不要用 emoji 或真实美术素材**。
7. **数值皆为占位**，标注「可调」；改数值优先改数据 JSON / CFG 常量，不打码。

## 4. 文件地图

### 设计文档
| 文件 | 内容 |
|---|---|
| GDD.md | 主设计（应激/双形态/武器/进化/敌人/BOSS/事件/局外/MVP），修订记录 v0.8 |
| 数值对照表.md | 技能双层/武器/进化/敌人/BOSS/经济占位数值 + 平衡规则 |
| 规则表-三选一与成长.md | 升级池权重/保底/武器成长/伤害公式 |
| 规则表-时间轴与被动.md | 20 分钟时间轴、应激/普通被动各 10 |
| 表现层规格.md | UI 线框/美术/音频规格 |
| 内容与叙事.md | 剧情/25 成就/无尽模式/120 词条图鉴目标 |
| 技术与排期.md | H5+Cocos 选型、架构、80 项验收、8 周排期、合规清单 |
| 开发-第1周开工包.md | D1-D8 任务、场景层级、25 项验收 |
| 文档索引.md | 全部文档目录（含测试资产） |
| 发布记录.md | TOY 发布/迭代记录（id/slug/链接/状态） |

### 代码与测试
| 路径 | 说明 |
|---|---|
| web-demo/index.html | **当前唯一可玩体**：本地浏览器试玩 v0.3（无引擎依赖） |
| cocos-starter/ | Cocos Creator 3.x 骨架（16 TS + 4 JSON + README）：**尚未在编辑器里验证过** |
| logic-sim/ | Node 规则验算（test.mjs 21 断言）+ 千局模拟（simulate.mjs，DPS/MELEE/DODGE 可覆盖） |
| 测试指南.md | 免编辑器三层测试路径（L0 规则 / L1 数值 / L2 手感） |

### 工具与发布
| 路径 | 说明 |
|---|---|
| .toy-skill/skills/toy/ | **TOY 发布技能**（SKILL.md + content-checklist + error-codes + installation + toy_doctor.py）——发布前必读 |
| .toy-skill/make_poster.py | 封面生成脚本（Pillow，1200×900） |
| poster.png | 当前线上封面 |

## 5. 运行与测试

```bash
# 本地试玩（优先）
cd web-demo && python -m http.server 8080   # 手机同 WiFi 访问 http://<IP>:8080/
# 或桌面直接双击 web-demo/index.html

# 规则验算 / 数值模拟
cd logic-sim && node test.mjs && node simulate.mjs 500
```

## 6. TOY 发布流程（铁律，严格遵守）

1. **禁止擅自发布/更新**：用户已明确「先不用发 TOY，在本地测试」。任何发布/更新必须等用户明确说「可以发」。
2. 流程（详见 .toy-skill/skills/toy/SKILL.md 铁律）：
   - 上传前先跑 `toy_doctor.py web-demo --poster poster.png --slug hachimi-stress-demo`（当前 0 警告）
   - 更新命令（不带 --yes）= 只出预览链接；**必须先给用户预览并拿到明确确认，才能加 --yes**
   - 同一 Toy 同时只有一个版本在审核（错误码 307013），被拦就等上一版审核落定
3. 账号：吴吴的京（uid 3546815827806287），登录态已保存；失效时 `toy login`（浏览器 OAuth）
4. **待办（等用户发话）**：把 v0.3 内容以 `toy update 26714499637248 web-demo --title "…v0.3" --visibility link-only --poster poster.png` 预览 → 确认 → --yes 提交

## 7. 环境坑（重要，先读再动网）

- **本机 npm/git 都配了代理 http://127.0.0.1:7897（Clash），代理不开时 npm/git 全挂**；GitHub 直连被墙，**push 必须开代理**。
  - npm 失败：临时 `npm config delete proxy && npm config delete https-proxy`（先备份 ~/.npmrc，删代理后 registry 直连可用）
  - git 失败：临时 `git config --global --unset http.proxy && unset https.proxy`（先备份 ~/.gitconfig；push 时恢复回代理）
- **github.com 被墙**，但 api.github.com 与 cdn.jsdelivr.net 可达——拉 GitHub 内容用这两个（toy 技能就是经 jsdelivr 离线取的）。
- **toy CLI**：C:\Users\Administrator\AppData\Local\Programs\toy\toy.exe（bash 里 PATH 不生效，用完整路径）。
- 查询：`toy mylist --json`、`toy stats <id> --json`；登录态失效错误码 307001/307029 → `toy login` 后重试一次，仍失败停下报告。

## 8. 已知问题与待办

### P0（用户决策/反馈中）
- [ ] 用户尚未反馈 web-demo v0.3 本地测试结果（随机升级池/固定摇杆/追踪弹/受击反馈 是否满意）
- [ ] 用户批准后：把 v0.3 发布到 TOY（update 流程，见 §6-4）
- [ ] cocos-starter 骨架未在 Cocos Creator 编辑器里打开验证过（API 按 3.8 编写，可能有编译错误要修）

### P1（下次迭代候选）
- [ ] Cocos 侧把 web-demo v0.3 玩法（随机升级池/追踪弹/受击反馈/固定摇杆）同步进骨架脚本
- [ ] 应激技能组（老吴战吼/棘背龙形态等应激版技能）目前只有数值表，游戏内未实现
- [ ] 复合弓在 Cocos 骨架里还没有索敌/追踪
- [ ] 三选一在 Cocos 侧还没接 weapons/evolutions JSON

### P2（后置）
- [ ] 词条图鉴、局外养成（南北绿豆/领养进度）、无尽模式
- [ ] 数值平衡：模拟已暴露「击杀应激 +2 会被衰减吃光，站撸几乎攒不出应激模式」，建议连杀奖励或衰减 3→2

## 9. 用户偏好记录（避免踩雷）

- 先本地测、满意再发 TOY；**发布要显式确认**
- 视觉资产一律占位符，不要 emoji 真图
- 升级/掉落要**随机**，不要固定套路
- 反馈过的问题：看不到敌人（已修：坐标系映射 + 屏幕内刷怪）、角色出屏（已修：钳制）、受击无反馈（已修）、摇杆不固定（已修）、飞弹不追踪（已修）
- 授权变化：曾授权「快速迭代直接提交修复版」，但随后收窄为「先不用发 TOY」——**以最近指令为准：暂停 TOY 推送**

## 10. 建议的下一步（按顺序）

1. **等用户反馈 v0.3 本地测试结果** → 按反馈继续改 web-demo（纯本地，不发 TOY）
2. 用户说「可以发」后：doctor 预检 → update 预览 → 确认 → --yes 提交 v0.3
3. 并行可做：打开 cocos-starter 修编译错误、把 v0.3 玩法同步进 Cocos 骨架
4. 数值上把 logic-sim 调整结果回填 数值对照表.md

> 最后提醒：一切以用户最新指令为准；拿不准就先问，别擅自发布、别擅自改设计基线。
