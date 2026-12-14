# 系统架构设计说明书（SAD）与架构决策记录（ADR）

- **项目名称**：ArchPrism —— 基于渐进式三维架构可视化的个人技术作品集与工程博客系统
- **文档版本**：v1.1.0（按 Phase 1 评审修订：渐进式展开 + 开源生态复用 + 明亮极简美学）
- **作者**：刘朔
- **更新日期**：2026-12-14

---

## 1. 核心设计哲学修订（v1.1 核心准则）

1. **渐进式复杂度披露（Progressive Disclosure — 首屏 3 秒看懂）**：
   - **L0 宏观全景态（默认）**：画布仅展示 **5 个高内聚核心子系统模块** 与 **5 条主干数据流**，杜绝满屏密集节点与蛛网连线。
   - **L1 聚焦下钻态（点击展开）**：点击任一宏观模块，相机平滑拉近，该模块在原位优雅展开其内部 **3～4 个核心子算子**，其余未选中模块自动退为半透明背景（Spotlight 聚光灯模式），画面活跃焦点始终不超过 5 个。
   - **L2 深度工程透视（折叠抽屉）**：右侧极简详情卡默认只展示“一句话职责 + 核心指标徽章”，具体实现细节、评测对比表与面试高频追问全部采用手风琴折叠（Accordion）按需点开。
2. **最大化复用成熟开源生态（Don't Reinvent the Wheel）**：
   - 3D 圆角几何体、贝塞尔连线、柔和接触阴影、HTML 悬浮锚点与相机轨道控制直接复用 **`@react-three/drei`**；
   - 2D 平面架构视图直接引入业界标准流程图库 **`@xyflow/react`（React Flow）**，零手写 SVG 拓扑轮子；
   - 展开过渡动效复用 **`framer-motion`**，技术文章排版直接复用 **`react-markdown` + `remark-gfm` + `@tailwindcss/typography`**。
3. **明亮极简工程美学（Light Minimalist Studio）**：
   - 采用纯净浅灰白图纸背景（`#F8FAFC` / `#FFFFFF`）、哑光白瓷立体模块卡片、柔和接触投影与克制语义点缀色（深海蓝 `#2563EB`、翡翠绿 `#059669`、琥珀橙 `#D97706`），将技术面试官的注意力 100% 留给项目架构与工程成果。

---

## 2. 开源组件复用矩阵（OSS Leverage Matrix）

| 能力领域 | 选用成熟开源模块 | 解决的问题（避免造轮子） |
| :--- | :--- | :--- |
| **静态应用框架** | `next@^14.2` (`output: 'export'`) | 路由预渲染、代码分割、一键产出可部署 GitHub Pages / Vercel 的纯静态站点 |
| **3D 声明式原语** | `@react-three/fiber` + `@react-three/drei` | 直接复用 `RoundedBox`、`QuadraticBezierLine`、`Html`、`OrbitControls`、`ContactShadows`，免写底层 WebGL 着色器与几何网格生成代码 |
| **2D 交互拓扑图** | `@xyflow/react` (React Flow) | 开箱即用的 2D 节点连线、拖拽缩放、自适应视口（`fitView`）与无障碍降级体验 |
| **自然交互动效** | `framer-motion` + `lucide-react` | 侧边面板滑入、折叠手风琴展开、步骤进度切换的物理弹簧过渡与统一线性图标 |
| **轻量状态与校验** | `zustand` + `zod` | 零样板代码的跨 3D/DOM 状态同步，以及架构 JSON 数据的编译/测试期强校验 |
| **技术博客排版** | `react-markdown` + `remark-gfm` + `@tailwindcss/typography` | 直接获得出版级学术/技术文档排版（`prose-slate`）、GFM 表格与代码块样式 |

---

## 3. 系统分层架构图

```mermaid
flowchart TB
  subgraph UI["明亮极简页面层 (Next.js App Router SSG)"]
    HOME["/ 首页：多岗位视角切换 + 5模块极简3D架构台 + 核心作品与文章"]
    PROJ["/projects/[slug]：沉浸式架构工作台 + 折叠式评测对照数据"]
    BLOG["/blog & /blog/[slug]：Markdown 工程复盘文章 + 一键跳回架构节点"]
    RES["/resume：三大方向求职简历在线预览与单页 PDF 下载"]
  end

  subgraph Viewer["渐进式双模架构可视化层 (Progressive Arch Viewer)"]
    STORE["useArchStore (Zustand)\n宏观全景态 <-> 子系统下钻展开态 / 链路步骤回放 / 3D-2D切换"]
    R3F["Arch3DScene (@react-three/drei)\n白瓷 RoundedBox + QuadraticBezierLine + 脉冲光点 + ContactShadows"]
    FLOW2D["Arch2DFlow (@xyflow/react)\n同源数据驱动的 React Flow 平面拓扑图"]
    PANEL["ProgressiveInspector (framer-motion)\n默认精简摘要 + 按需展开的实现要点与面试问答手风琴"]
  end

  subgraph Data["两级渐进领域模型与内容层"]
    SCHEMA["Zod 两级契约 (MacroModule -> SubModule[])"]
    ML["ml-tutor.arch.ts (5大宏观模块 -> 按需展开16个子算子 + 3条精简链路)"]
    POSTS["content/posts/*.md (真实工程排障与架构复盘文章)"]
  end

  UI --> Viewer
  UI --> Data
  R3F <--> STORE
  FLOW2D <--> STORE
  PANEL <--> STORE
  Viewer --> SCHEMA
  ML --> SCHEMA
```

---

## 4. 关键架构决策记录（ADRs v1.1）

- **ADR-001（静态导出零运维部署）**：采用 Next.js 14 + React 18 稳定生态组合配合 `output: 'export'`，彻底规避 React 19 与 WebGL reconciler 的依赖冲突风险，保证零服务器成本长期在线访问。
- **ADR-002（两级渐进式拓扑模型取代扁平全量大图）**：将原来的“首屏同时渲染 7 层 19 节点”重构为 **「L0 五大核心模块全景 + L1 点击原位展开子模块 + 聚光灯背景淡化」** 的两级层次结构（Hierarchical Graph），符合人类视觉工作记忆 $5 \pm 2$ 法则。
- **ADR-003（全面拥抱 `@react-three/drei` 与 `@xyflow/react`）**：摒弃手写三维曲线采样器和手写 2D SVG 布局引擎，直接组合社区高星开源原语，将代码量压缩 50% 以上，同时显著提升渲染质感与交互稳定性。
- **ADR-004（明亮极简设计系统）**：全局统一浅色高对比度工程配色（Slate-50 画布 + 纯白卡片 + 细边框阴影），消除炫技式霓虹光污染，确保面试官视线聚焦于架构逻辑与量化指标。
- **ADR-005（契约测试门禁）**：保留 Vitest 对两级节点唯一性、宏观/子模块坐标防重叠、链路引用完整性与 Markdown 文章元数据的自动化测试门禁。
