# 系统架构设计说明书（SAD）与架构决策记录（ADR）

- **项目名称**：ArchPrism —— 基于声明式三维架构可视化的个人技术作品集与工程博客系统
- **文档版本**：v1.0.0（Phase 1 评审基线）
- **作者**：刘朔
- **更新日期**：2026-12-14

---

## 1. 架构设计目标与原则

1. **引擎与业务数据彻底解耦（Engine-Data Separation）**：三维渲染引擎只识别抽象拓扑协议（`ArchitectureSpec`），不耦合任何具体业务项目（如机器学习助教系统或管理后台），确保引擎具备产品级复用能力。
2. **单一事实源驱动双模渲染（Single Source, Dual View）**：3D WebGL 空间拓扑与 2D 平面分层拓扑严格消费同一份 Schema 数据与同一套交互状态机（选中节点、激活链路步骤、层级过滤）。
3. **构建期契约失败关闭（Build-time Fail-Closed）**：任何架构节点坐标冲突、边引用断裂或 MDX Frontmatter 缺失，必须在单元测试（Vitest）与静态构建（`next build`）阶段直接拦截，绝不带病上线。
4. **高频渲染状态与 DOM 状态隔离（Frame-Loop Isolation）**：Three.js 60Hz 帧动画（粒子位移、相机插值、节点悬浮微动）全部在 `useFrame` 内通过 `ref` 直接更新 GPU 变换矩阵，严禁触发 React 组件树每秒 60 次重渲染。

---

## 2. 系统总体分层架构

```mermaid
flowchart TB
  subgraph Delivery["静态构建与交付层 (Build & CI/CD Layer)"]
    GHA["GitHub Actions CI\n(Lint → TypeCheck → Vitest → SSG Export)"]
    HOST["静态托管平台\n(GitHub Pages / Vercel / Nginx)"]
  end

  subgraph AppLayer["应用路由与页面层 (Next.js App Router - SSG)"]
    HOME["/ 首页\n工程定位 + 多岗位视角切换 + 旗舰3D预览"]
    PROJ["/projects & /projects/[slug]\n交互式 3D 架构展厅 + 评测实验看板"]
    BLOG["/blog & /blog/[slug]\nMDX 工程复盘博客 + 架构节点深链跳转"]
    RES["/resume\n三大求职方向能力矩阵 + 单页 PDF 简历直达"]
  end

  subgraph EngineLayer["三维架构可视化与交互引擎层 (Arch3D Engine)"]
    STORE["ArchViewerStore (Zustand)\n选中节点 / 链路状态机 / 爆炸间距 / 2D-3D模式 / 层级过滤"]
    CANVAS["Arch3DCanvas (React Three Fiber)\nCameraRig + LayerPlanes + SemanticNodes + BezierEdges + FlowParticles"]
    VIEW2D["Arch2DFallback\n响应式分层 SVG/卡片拓扑视图 (WebGL 降级与平面阅读)"]
    HUD["HUD 控制器与工程抽屉\nScenarioPlayerBar + LayerFilterPanel + NodeInspectorDrawer"]
  end

  subgraph DomainLayer["领域契约与静态内容层 (Domain Schema & Content)"]
    SCHEMA["Zod 拓扑契约与校验器\nArchitectureSpec + GraphInvariantValidator"]
    DATA_ML["ml-tutor.arch.ts\n机器学习智能助教系统 (7层/18节点/3剧本)"]
    DATA_EXT["veteran-platform.arch.ts (可扩展槽位)\n退役大学生管理系统架构规格"]
    MDX_SRC["content/posts/*.mdx\n架构设计与排障深度技术文章"]
  end

  AppLayer --> EngineLayer
  AppLayer --> DomainLayer
  CANVAS <--> STORE
  VIEW2D <--> STORE
  HUD <--> STORE
  EngineLayer --> SCHEMA
  DATA_ML --> SCHEMA
  DATA_EXT --> SCHEMA
  GHA --> AppLayer
  GHA --> HOST
```

---

## 3. 核心交互与状态流转时序

以技术面试官点击「播放链路剧本 → 点击某一激活模块查看源码与评测指标」为例：

```mermaid
sequenceDiagram
  participant User as 技术面试官
  participant Bar as ScenarioPlayerBar (DOM)
  participant Store as ArchViewerStore (Zustand)
  participant R3F as Arch3DCanvas (WebGL useFrame)
  participant Cam as CameraRig
  participant Drawer as NodeInspectorDrawer (DOM)

  User->>Bar: 选择剧本「在线教材证据问答」并点击播放
  Bar->>Store: selectScenario("online-qa") & play()
  loop 每一步骤定时或手动单步推进
    Store->>Store: nextStep() -> 更新 activeNodeIds, activeEdgeIds, stepPayload
    Store-->>R3F: 订阅通知激活边集合变更
    Note over R3F: useFrame 60FPS 沿三次贝塞尔曲线推进脉冲粒子 (零 React 重渲染)
    Store-->>Bar: 更新底部步骤解说与输入/输出数据契约预览
  end
  User->>R3F: 点击三维空间中的「Hybrid RRF 融合检索器」节点
  R3F->>Store: selectNode("hybrid-rrf") & pause()
  Store-->>Cam: 更新聚焦目标坐标 targetPosition
  Note over Cam: 平滑阻尼插值 (damp3) 移动相机观察视角
  Store-->>Drawer: 展开右侧抽屉，渲染职责、MRR 0.375→0.596 对照指标与面试问答
```

---

## 4. 工程目录结构规范

项目独立存放于 `E:\find offer\portfolio-blog\`，作为完整的标准前端/可视化软件工程仓库管理：

```text
portfolio-blog/
├── .github/
│   └── workflows/
│       └── ci.yml                       # 持续集成流水线：类型检查 + 单元测试 + 静态构建门禁
├── docs/                                # 软件工程全生命周期规范文档
│   ├── 01-SRS-需求规格说明书.md
│   ├── 02-SAD-系统架构设计与ADR.md
│   ├── 03-3D-Engine-DSL-and-MLTutor-Design.md
│   └── 04-Engineering-Workflow-and-Test-Plan.md
├── public/
│   └── resumes/                         # 同步托管三大方向最新单页 PDF 简历供在线预览下载
├── src/
│   ├── app/                             # Next.js App Router 静态路由
│   │   ├── layout.tsx                   # 全局导航、主题、元数据与页脚
│   │   ├── page.tsx                     # 首页：多岗位视角名片 + 旗舰作品 3D 交互预览 + 精选文章
│   │   ├── projects/
│   │   │   ├── page.tsx                 # 代表作矩阵展厅
│   │   │   └── [slug]/page.tsx          # 项目详情页：全屏级 3D/2D 架构工作台 + 评测指标与架构解读
│   │   ├── blog/
│   │   │   ├── page.tsx                 # 工程技术博客列表（标签筛选 + 搜索）
│   │   │   └── [slug]/page.tsx          # MDX 技术文章详情页（含目录 TOC + 3D 架构深链卡片）
│   │   └── resume/
│   │       └── page.tsx                 # 在线交互式多方向简历与 PDF 下载中心
│   ├── schemas/
│   │   └── architecture.schema.ts       # Zod 强类型 DSL 定义 + 图谱拓扑合法性校验函数
│   ├── engine/
│   │   └── arch3d/                      # 领域无关的通用三维架构可视化引擎
│   │       ├── store/useArchStore.ts    # Zustand 状态机（播放控制、节点聚焦、爆炸系数、层级开关）
│   │       ├── utils/layoutMath.ts      # 层间距爆炸变换、贝塞尔控制点生成、包围盒相机距离计算
│   │       ├── scene/Arch3DCanvas.tsx   # R3F Canvas 容器、灯光环境、按需帧率控制与 WebGL 探测
│   │       ├── scene/CameraRig.tsx      # OrbitControls 封装 + 节点点击平滑聚焦阻尼相机
│   │       ├── scene/LayerPlanes.tsx    # 半透明分层网格底座与层级三维铭牌
│   │       ├── scene/SemanticNode.tsx   # 按模块类型区分几何语义的三维节点 + 悬浮微交互
│   │       ├── scene/BezierEdge.tsx     # 空间有向曲线与发光脉冲数据流粒子 (FlowParticles)
│   │       ├── fallback/Arch2DView.tsx  # 同源 DSL 驱动的 2D 结构化分层拓扑视图
│   │       └── hud/                     # 悬浮控制面板、链路播放器与右侧节点工程透视抽屉
│   ├── data/
│   │   ├── profile.ts                   # 个人多岗位视角配置与核心量化工程指标
│   │   └── architectures/
│   │       ├── index.ts                 # 架构图谱注册表
│   │       └── ml-tutor.arch.ts         # 旗舰建模：机器学习智能助教系统 7 层 18 节点 3 剧本完整数据
│   ├── content/
│   │   └── posts/                       # 真实工程复盘 MDX 博客文章（教材建库、混合检索调优、3D引擎设计等）
│   ├── lib/
│   │   └── mdx.ts                       # 构建期 MDX 读取、Frontmatter 校验与阅读时长计算
│   └── components/                      # 通用 UI 组件（导航栏、角色视角切换器、指标卡、代码高亮块）
├── tests/                               # Vitest 自动化单元测试套件
│   ├── architecture-schema.test.ts      # 校验图谱无悬空边、无节点碰撞、剧本步骤 100% 可达
│   ├── layout-math.test.ts              # 校验层间距爆炸坐标变换与贝塞尔采样数学函数
│   └── arch-store.test.ts               # 校验链路回放状态机（播放/暂停/单步/重置/深链初始化）
├── next.config.mjs                      # 静态导出配置 (output: 'export', basePath 兼容)
├── vitest.config.ts
├── tsconfig.json
└── package.json
```

---

## 5. 架构决策记录（Architecture Decision Records, ADRs）

### ADR-001：采用 Next.js App Router 静态导出（SSG）而非带常驻后端的 SSR 架构
- **背景**：求职作品集需要在简历 PDF 上附带一个**长期稳定、秒开、零维护成本**的公网访问链接；若依赖自购云服务器部署后端 API，一旦服务器到期或休眠会导致面试官点击简历链接时访问失败。
- **决策**：采用 `Next.js (App Router, output: 'export') + TypeScript + Tailwind CSS`，所有架构 DSL 与 MDX 博客在构建期静态编译，生成纯静态资产包。
- **备选方案对比**：
  - *Next.js + FastAPI 双端部署*：虽多一层 HTTP 接口，但纯展示型架构元数据无运行时写库刚需，反而引入跨域、冷启动延迟与服务器运维单点故障。
  - *纯客户端 CRA / 旧版脚手架*：缺乏静态路由预渲染，不利于技术博客文章的 SEO 与首屏秒开体验。
- **影响**：可零成本一键托管至 GitHub Pages 或 Vercel；需要注意在 `next.config.mjs` 中启用 `images: { unoptimized: true }` 并支持 `NEXT_PUBLIC_BASE_PATH` 适配子路径。

### ADR-002：采用声明式 DSL + React Three Fiber 构建通用 3D 架构引擎，而非导入 Blender 静态 `.glb` 模型
- **背景**：传统 3D 个人网站（如常见 Blender 房间模型）虽然炫酷，但模型体积大（数 MB 至数十 MB）、无法表达精确的软件模块调用拓扑，且后续新增第二个项目时必须重新用建模软件手工建模。
- **决策**：采用 `@react-three/fiber` + `@react-three/drei` 构建**数据驱动的程序化三维架构引擎（Procedural Declarative 3D Engine）**，所有分层底座、几何语义节点、有向贝塞尔连线与脉冲粒子均由 `ArchitectureSpec` 数据在运行时程序化生成。
- **影响**：
  - **零重型资产下载**：首屏无需下载几兆的 `.glb` 模型，加载极快；
  - **高复用工程价值**：后续为「退役大学生士兵管理系统」或任何微服务系统增加 3D 架构展示，仅需编写一份 200 行的 TypeScript 数据文件即可自动获得立体拓扑、相机聚焦与脉冲回放能力；
  - **面试加分项**：可直接向面试官展示“用 DSL 抽象三维拓扑可视化引擎”的前端架构与图形学工程能力。

### ADR-003：采用 Zustand 外部状态机 + `useFrame` Ref 直写策略隔离 60FPS 动画循环
- **背景**：在 React + Three.js 混合应用中，若把脉冲粒子的实时进度 `t ∈ [0, 1]` 或相机插值坐标存入 React `useState`，会导致每秒 60 次组件重渲染，严重拖垮 DOM 抽屉与画布帧率。
- **决策**：
  - 低频离散业务状态（当前选中节点 `selectedNodeId`、当前剧本 `activeScenarioId`、当前步骤索引 `currentStepIndex`、爆炸系数 `explodeFactor`、视图模式 `viewMode`）统一由轻量外部状态库 **Zustand (`useArchStore`)** 管理；
  - 高频连续帧状态（粒子沿曲线的位置、激活节点呼吸发光强度、相机平滑阻尼过渡）全部在 R3F 的 `useFrame((state, delta) => ...)` 回调内直接操作 Three.js `Mesh` / `Group` 的 `ref` 属性，**实现动画期间零 React 组件重渲染**。
- **影响**：兼顾 DOM HUD 与 WebGL 场景的状态同步简洁性，同时在核显轻薄本上也能稳定跑满帧率。

### ADR-004：强制提供同源 2D 分层拓扑视图与 WebGL 异常降级边界
- **背景**：部分企业内网办公电脑可能禁用了浏览器硬件加速（WebGL 不可用），且部分面试官在阅读复杂依赖时习惯对照平面架构框图。
- **决策**：实现 `WebGLCapabilityDetector` + `ErrorBoundary`，并在工具栏显式提供 **「3D 空间视图 / 2D 平面拓扑」** 一键切换开关。`Arch2DView` 直接读取同一份 `ArchitectureSpec` 与 `useArchStore` 状态，支持完全一致的节点点击透视与剧本步骤高亮。
- **影响**：消除 WebGL 单点崩溃风险，满足可用性（Accessibility）与生产级容错标准。

### ADR-005：使用 Zod + Vitest 建立架构图谱拓扑不变量门禁（Graph Invariant Gate）
- **背景**：手工编写包含 7 层、18+ 节点、25+ 有向边与多条回放剧本的架构数据时，极易出现拼写错误导致的“悬空边”“剧本引用不存在的边”或“同层两个三维节点坐标太近发生穿模重叠”。
- **决策**：在 `src/schemas/architecture.schema.ts` 中除字段级 Zod 校验外，编写确定性拓扑校验器 `validateArchitectureGraph(spec)`，并在 Vitest 测试套件中强制断言：
  1. 层 ID 与节点 ID 全局唯一；
  2. 所有 `Edge.from` 与 `Edge.to` 均指向合法节点；
  3. 所有 `FlowScenario.steps` 引用的 `activeNodes` 与 `activeEdges` 均存在；
  4. 同一层内任意两节点的水平面欧氏距离 $\sqrt{\Delta x^2 + \Delta z^2} \ge d_{\min}$（防穿模重叠断言）。
- **影响**：将三维可视化场景的数据缺陷消灭在 `npm test` 阶段，充分体现形式化契约与测试驱动的软件工程素养。
