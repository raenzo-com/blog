# RaeN 0L — 博客品牌与视觉资产记录

- **博客名**：`RaeN 0L`
- **作者名**：`Ryan Valor`
- **域名**：`https://www.raenzo.com`
- **风格定位**：NieR / YoRHa 机体编号美学 × Catppuccin Mocha 配色 × 克制的工程冷幽默

---

## 备选 Slogan

1. **`Everything that works is designed to be rebuilt.`**
   - 一切能跑的系统，终将被推倒重构。（化用 *NieR:Automata* 2B 开场白，最适合做首页主 Slogan / OG 图）
2. **`Built to last. Rebuilt anyway.`**
   - 按长久运行来搭，反正迟早推倒重来。（极短利落，适合副标题 / Bio / Footer）
3. **`Stable is just a state before the next migration.`**
   - 稳定，只是下一次迁移前的暂态。
4. **`Code says how. This log says why.`**
   - 代码说明怎么跑，这里记录为什么。（偏专业理性，适合 `<meta description>` 或 About 页）
5. **`Unit 0L // Logging the rationale behind unnecessary rebuilds.`**
   - 0L 号机 // 记录那些并不必要的重构背后的理由。（最呼应 `RaeN 0L` 编号设定）

---

## 视觉资产

| 文件 | 规格 | 说明 |
| --- | --- | --- |
| `favicon.svg` | `512 × 512` 纯矢量路径 | Catppuccin Mocha 底色 + 几何 `0L` 标识，无字体依赖，小尺寸（16px）同样清晰 |
| `og.png` | `1200 × 630` PNG | Open Graph 社交分享封面图（基于 `og.svg` 渲染） |
| `og.svg` | `1200 × 630` SVG | `og.png` 矢量源文件，如需更换 Slogan，改完文案后执行 `rsvg-convert -w 1200 -h 630 og.svg -o og.png` 即可重新导出 |
| `avatar.png` | `1024 × 1024` PNG | Ryan Valor 专属徽章头像（适配圆形与方形裁切，基于 `avatar.svg` 渲染） |
| `avatar.svg` | `1024 × 1024` SVG | `avatar.png` 矢量源文件，与 `favicon.svg`、`og.png` 保持同一套 NieR / YoRHa × Catppuccin Mocha 视觉体系 |
| `avatar-illustrated.png` | `1:1` PNG | Ryan Valor 轻二次元人物插画头像（Catppuccin Mocha 底色 + 薰衣草紫菱形光环 + 领口薄荷绿菱形徽章，适配圆形裁切） |

### 色板参考（Catppuccin Mocha）

| Token | Hex | 用途 |
| --- | --- | --- |
| Mantle | `#181825` | 背景深层 |
| Base | `#1e1e2e` | 主背景 |
| Surface0 | `#313244` | 网格与分隔线 |
| Surface1 | `#45475a` | 辅助边框 |
| Overlay0 | `#6c7086` | 弱化元信息 |
| Subtext1 | `#bac2de` | Slogan 正文 |
| Text | `#cdd6f4` | 主标题与标识 |
| Lavender | `#b4befe` | 细框、角标、域名 |
| Green | `#a6e3a1` | 状态点与主强调色 |
