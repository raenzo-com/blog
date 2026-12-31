# RaeN 0L — 博客品牌与视觉资产记录

- **博客名**：`RaeN 0L`
- **Unit 代号**：`0L`（Code `0`, Type **L**og），所属编队 **`1S 0L 2C 2D`**（*One soul to see today* / 「一缕灵魂，见证今日」）
- **作者名**：`Ryan Valor`（Handle：`ry2d` · Unit 代号：`2D`，Code `2`, Type **D**irector / **D**ev）
- **域名**：`https://www.raenzo.com`
- **风格定位**：NieR / YoRHa 机体编号美学 × Catppuccin Latte / Mocha 双主题 × 克制的工程冷幽默

---

## 编队代号体系（`1S 0L 2C 2D`）

仿 *NieR:Automata* YoRHa 机体编号美学（`Code` + `Type`），各独立 Unit 按序连读为 **`One soul to see today`**（「一缕灵魂，见证今日」）：

| 代号 | 编号规则 | 对应 Unit | 说明 |
| --- | --- | --- | --- |
| **`1S`** | Code `1`, Type **S**warm | `agent-swarm` | 24/7 运行在 `2C` 集群中的多角色 AI Agent 军团（1 Lead + 10 Worker 池） |
| **`0L`** | Code `0`, Type **L**og | `RaeN 0L`（Blog） | 个人博客与折腾思考日志（`www.raenzo.com`） |
| **`2C`** | Code `2`, Type **C**luster | `Cluster`（`home-ops`） | 三节点 Talos Linux + Flux GitOps Homelab 集群 |
| **`2D`** | Code `2`, Type **D**irector（/ **D**ev） | **Ryan Valor**（`ry2d`） | 个人主体代号，昵称 `ry2d`（兼藏轻度二次元 `2D` 彩蛋） |

---

## 备选 Slogan

1. **`Everything that works is designed to be rebuilt.`**
   - 一切能跑的系统，终将被推倒重构。（化用 *NieR:Automata* 2B 开场白，首页主 Slogan / OG 图）
2. **`Built to last. Rebuilt anyway.`**
   - 按长久运行来搭，反正迟早推倒重来。（副标题 / Bio / Footer）
3. **`Stable is just a state before the next migration.`**
   - 稳定，只是下一次迁移前的暂态。
4. **`Code says how. This log says why.`**
   - 代码说明怎么跑，这里记录为什么。（`<meta description>` / About 页）
5. **`Unit 0L // Logging the rationale behind unnecessary rebuilds.`**
   - 0L 号机 // 记录那些并不必要的重构背后的理由。

---

## 视觉资产

| 文件 | 规格 | 说明 |
| --- | --- | --- |
| `favicon.svg` | `512 × 512` 纯矢量路径 | Catppuccin Mocha 底色 + 几何 `0L` 标识，无字体依赖，小尺寸（16px）同样清晰 |
| `og.png` | `1200 × 630` PNG | Open Graph 社交分享封面图（基于 `og.svg` 渲染） |
| `og.svg` | `1200 × 630` SVG | `og.png` 矢量源文件 |
| `avatar.png` / `avatar-latte.png` | `1024 × 1024` PNG | Ryan Valor（Unit 2D / `ry2d`）专属 `RV` 徽章头像（Mocha 深色 / Latte 浅色双主题，顶部微标 `UNIT 2D`） |
| `avatar.svg` / `avatar-latte.svg` | `1024 × 1024` SVG | `avatar.png` / `avatar-latte.png` 矢量源文件 |
| `avatar-illustrated.png` | `1:1` PNG | Ryan Valor 轻二次元人物插画头像（Catppuccin Mocha 底色 + 薰衣草紫菱形光环 + 领口薄荷绿菱形徽章） |
| `unit-1s-mech.png` / `-latte.png` | `1024 × 1024` PNG | Unit 1S（Agent Swarm）机械中枢版 Lead 头像（深色 / 浅色双主题，源自 `units/agent-swarm/lead-mech-avatar{,-latte}.png`） |
| `unit-0l-blog.png` / `-latte.{png,svg}` | `1024 × 1024` PNG / SVG | Unit 0L（RaeN 0L）专属 `0L` 徽章头像（深色 / 浅色双主题，源自 `units/blog/avatar{,-latte}.{png,svg}`） |
| `unit-2c-cluster.png` / `-latte.{png,svg}` | `1024 × 1024` PNG / SVG | Unit 2C（Cluster）专属 `2C` 徽章头像（深色 / 浅色双主题，源自 `units/cluster/avatar{,-latte}.{png,svg}`） |

### 色板参考（Catppuccin Mocha / Latte 双主题，遵循官方 Style Guide）

| Token | Mocha | Latte 映射 | 用途 |
| --- | --- | --- | --- |
| Crust | `#11111b` | `#dce0e8`（遮罩用半透明 Text） | 阴影与深色遮罩 |
| Mantle | `#181825` | `#e6e9ef` | 次级面板：卡片、代码块、弹窗与抽屉底面 |
| Base | `#1e1e2e` | `#eff1f5` | 主背景与强调色上前景色（On Accent） |
| Surface0 | `#313244` | `#ccd0da` | 行内代码底色、网格与悬停底纹 |
| Surface1 | `#45475a` | `#bcc0cc` | 弱分隔线（`--hairline`） |
| Overlay0 / Overlay2 | `#6c7086`（Overlay0） | `#7c7f93`（Overlay2） | 3:1 强边框（`--hairline-strong`）；选中背景用 Overlay2 26% |
| Subtext0 | `#a6adc8` | `#60637a`（AA 校准） | 弱化元信息、日期与标签文字 |
| Subtext1 | `#bac2de` | `#5c5f77` | Slogan、摘要与辅助正文 |
| Text | `#cdd6f4` | `#4c4f69` | 主标题、正文与标识 |
| Green | `#a6e3a1` | `#266b28`（AA 校准） | 激活态、当前项、状态点与成功反馈 |
| Lavender | `#b4befe` | `#5457b8`（AA 校准） | 编队标识、角标、聚焦环（Active Border）与已访问链接 |
| Blue / Sky | `#89b4fa` / `#89dceb` | `#1652cc` / `#036c96`（AA 校准） | 正文与导航链接（悬停 Sky）、标签徽章（Tags / Pills） |
| Rosewater | `#f5e0dc` | `#dc8a78` | 输入框光标（Cursor） |
| Teal / Red | `#94e2d5` / `#f38ba8` | `#179299` / `#ab0c2e`（AA 校准） | 搜索命中高亮（Teal）/ 选中项高亮与错误态（Red） |
