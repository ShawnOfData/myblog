# 软件工程开发规范、测试策略与迭代里程碑计划

- **项目名称**：ArchPrism —— 基于声明式三维架构可视化的个人技术作品集与工程博客系统
- **文档版本**：v1.0.0（Phase 1 评审基线）
- **作者**：刘朔
- **更新日期**：2026-12-14

---

## 1. 软件工程生命周期与阶段门禁（Phase Gates）

本项目采用**五阶段增量交付 + 自动化门禁（Phase-Gate Iterative SDLC）**开发模式，每一阶段均对应明确的工程产物、可验证测试断言与规范的 Git 提交记录：

| 阶段 | 阶段名称 | 核心交付产物 | 准出验收门禁（Exit Gate） |
| :---: | :--- | :--- | :--- |
| **Phase 1** | **需求规格与架构建模（当前）** | `01-SRS`、`02-SAD & ADRs`、`03-3D-Engine-DSL`、`04-Test-Plan`、Git 基线提交 | 用户评审确认功能范围、7层19节点3剧本建模及 UI/交互预期 |
| **Phase 2** | **工程脚手架与领域契约层** | Next.js + TS + Tailwind + R3F + Vitest 初始化；`architecture.schema.ts` + `ml-tutor.arch.ts` + `layoutMath.ts` + `useArchStore.ts` | `npm run typecheck` 零错误；拓扑完整性单测与状态机单测 100% 通过 |
| **Phase 3** | **Arch3D 三维引擎与双模工作台** | R3F 7层三维场景、几何语义节点、三次贝塞尔有向边、60FPS 脉冲粒子、阻尼聚焦相机、HUD 播放器、节点透视抽屉、2D 拓扑降级视图 | 本地浏览器真机验证 3D 旋转/爆炸间距/3条剧本回放/节点抽屉/2D切换全部流畅无报错 |
| **Phase 4** | **作品集门户、MDX 工程博客与简历中心** | 多岗位视角首页、评测对比看板、3 篇源自真实排障与架构实践的 MDX 技术文章（支持一键跳回 3D 节点）、三大方向单页 PDF 在线预览下载 | 全路由静态渲染正常，深链 `?node=...&scenario=...` 精准定位 |
| **Phase 5** | **质量回归、CI/CD 与部署就绪** | `.github/workflows/ci.yml`（GitHub Actions 自动构建测试与 Pages 发布工作流）、项目工程级 `README.md` + 简历项目经历提炼稿 | `npm test` + `npm run build` 静态导出 `out/` 零警告通过，可直接一键推送上线 |

---

## 2. 版本控制与代码提交规范（Git & Code Standards）

1. **Conventional Commits 提交规范**：
   - `docs:` 需求、架构、ADR 与接口文档变更
   - `feat(schema):` 架构拓扑 Schema 与校验器
   - `feat(engine):` Arch3D 三维渲染、相机、粒子或 2D 拓扑视图
   - `feat(showcase):` 项目架构建模数据与评测展示
   - `feat(blog):` MDX 博客解析器与技术文章内容
   - `test:` 单元与集成测试
   - `ci:` GitHub Actions 持续集成与静态部署配置
2. **TypeScript 严格模式**：开启 `"strict": true`、`"noUncheckedIndexedAccess": true`（或等价强类型约束），禁止在引擎核心接口使用裸 `any`。

---

## 3. 自动化测试金字塔与测试用例清单（Vitest）

### 3.1 架构图谱契约与拓扑不变量测试（`tests/architecture-schema.test.ts`）
- **TC-SCHEMA-01**：校验 `ml-tutor.arch.ts` 完整符合 Zod `ArchitectureSpec` 契约，无缺失必填字段。
- **TC-SCHEMA-02**：断言所有 `Layer.id`、`Node.id`、`Edge.id`、`Scenario.id` 全局唯一。
- **TC-SCHEMA-03**：引用完整性断言——每个 `Node.layerId` 必须存在于 `layers`；每条 `Edge.from` 与 `Edge.to` 必须存在于 `nodes`。
- **TC-SCHEMA-04**：剧本可达性断言——每条 `FlowScenario` 的每个 `FlowStep` 中声明的 `activeNodes`、`activeEdges` 与 `focusNodeId` 必须在图谱中 100% 存在。
- **TC-SCHEMA-05**：三维空间防穿模碰撞断言——同一 `layerId` 下任意两个不同节点的水平欧氏距离 $\sqrt{(x_1-x_2)^2 + (z_1-z_2)^2} \ge 3.0$，防止三维几何体与悬浮文字重叠。
- **TC-SCHEMA-06**：负向防御测试——构造包含悬空边和过近节点的非法 Mock 图谱，验证 `validateArchitectureGraph()` 能准确检出并返回结构化错误码。

### 3.2 空间布局与曲线数学测试（`tests/layout-math.test.ts`）
- **TC-MATH-01**：验证爆炸系数 $k \in [0.75, 1.85]$ 变化时各层世界坐标 $Y$ 严格保持单调递减顺序（$Y_{L6} > Y_{L5} > \dots > Y_{L0}$）。
- **TC-MATH-02**：验证跨层与同层三次贝塞尔曲线控制点生成算法在端点 $t=0$ 与 $t=1$ 严格收敛于源/目标节点锚点，且同层往返边控制点不重合。

### 3.3 视图与链路回放状态机测试（`tests/arch-store.test.ts`）
- **TC-STORE-01**：切换剧本 `selectScenario(id)` 时步骤索引复位至 `0`，自动提取第 1 步激活节点与激活边集合。
- **TC-STORE-02**：单步前进 `nextStep()` 在到达末尾步骤时正确停止播放或按循环开关回绕，单步后退 `prevStep()` 不越界（$\ge 0$）。
- **TC-STORE-03**：点击节点 `selectNode(nodeId)` 时自动暂停正在自动播放的定时器（避免用户正在阅读右侧模块详情时画面突然跳走），并更新相机聚焦目标。
- **TC-STORE-04**：层级隔离过滤 `toggleLayer(layerId)` 与 `viewMode`（`3d` ↔ `2d`）切换时保留当前选中节点上下文。

### 3.4 MDX 内容编译与构建集成门禁（`tests/mdx-content.test.ts` & SSG Build）
- **TC-MDX-01**：扫描 `src/content/posts/*.mdx`，断言所有文章 Frontmatter（`title`、`date`、`summary`、`tags`）合法且 `slug` 无冲突。
- **TC-BUILD-01**：执行 `next build` 成功输出静态站点目录 `out/`，包含首页、项目 3D 展厅页、全部博客详情页及简历页的预渲染 HTML。

---

## 4. 首批配套工程复盘博客规划（源自真实研发记录）

为使博客内容与 3D 架构展厅形成深度互证，首期内置 3 篇高技术密度原创复盘文章（点击文中模块徽章可直接跳入 3D 展厅对应节点）：
1. **《442 页扫描版教材如何变成页级可核对的 RAG 知识库：六步离线流水线与 Parent CAS 版本原子发布》**
2. **《从 MRR 0.375 到 0.596：中文分词 BM25、RRF 混合融合与概念图谱多跳检索的同条件评测复盘》**
3. **《ArchPrism 架构手记：为什么我用声明式 DSL + React Three Fiber 从零构建了通用 3D 软件架构可视化引擎》**
