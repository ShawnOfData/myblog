# ArchPrism —— 渐进式 3D 架构可视化个人作品集与工程技术博客

面向技术面试官与招聘团队设计的**明亮极简工程作品集与技术博客系统**，内置基于声明式两级拓扑 DSL 的 **3D / 2D 双模软件架构可视化工作台**。

## 核心工程特性

1. **渐进式信息披露（Progressive Disclosure）**：
   - **L0 全景态**：首屏仅展示 5 个高内聚核心子系统模块，3 秒看清系统主干；
   - **L1 点击下钻态**：点击任一三维模块，相机平滑阻尼聚焦并原位扇形展开内部子算子，非焦点模块自动退为半透明背景；
   - **L2 按需详情与动态链路**：支持多剧本数据流脉冲回放，工程细节与设计权衡问答收纳于右侧折叠面板。
2. **站在成熟开源生态之上**：
   - 3D 立体渲染：`@react-three/fiber` + `@react-three/drei`（`RoundedBox` / `QuadraticBezierLine` / `ContactShadows` / `Html`）
   - 2D 无障碍与降级拓扑：`@xyflow/react`（React Flow 同源数据映射 + WebGL ErrorBoundary 自动兜底）
   - 状态与契约校验：`zustand` + `zod` + `vitest`
   - 博客与排版：`gray-matter` + `react-markdown` + `remark-gfm` + `@tailwindcss/typography`
3. **规范软件工程全流程产物**：
   - [01-SRS-需求规格说明书.md](./docs/01-SRS-需求规格说明书.md)
   - [02-SAD-系统架构设计与ADR.md](./docs/02-SAD-系统架构设计与ADR.md)
   - [03-3D-Engine-DSL-and-MLTutor-Design.md](./docs/03-3D-Engine-DSL-and-MLTutor-Design.md)
   - [04-Engineering-Workflow-and-Test-Plan.md](./docs/04-Engineering-Workflow-and-Test-Plan.md)

## 本地运行与验证

```bash
# 1. 启动本地开发服务器 (http://localhost:3000)
npm run dev

# 2. 运行 TypeScript 严格类型检查与 Vitest 单元测试（含三维空间防碰撞与引用完整性门禁）
npm run typecheck
npm test

# 3. 执行纯静态导出构建 (输出至 out/ 目录，可零成本部署至 Vercel / GitHub Pages / Nginx)
npm run build
```
