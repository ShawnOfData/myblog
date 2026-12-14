# 3D 架构可视化引擎 DSL 详细设计规范与「机器学习智能助教系统」三维建模

- **项目名称**：ArchPrism —— 基于声明式三维架构可视化的个人技术作品集与工程博客系统
- **文档版本**：v1.0.0（Phase 1 评审基线）
- **作者**：刘朔
- **更新日期**：2026-12-14

---

## 1. 通用三维架构 DSL 数据契约（`ArchitectureSpec`）

### 1.1 核心接口定义（TypeScript 契约草案）

```typescript
export type NodeCategory =
  | "client"        // 客户端 / 交互入口（扁平圆角终端块）
  | "gateway"       // API / WebSocket 网关（八角棱柱环）
  | "orchestrator"  // 核心编排器 / 路由器（发光八面体核心 + 外环）
  | "capability"    // 业务能力 / 工具沙箱（标准模块化方体）
  | "retriever"     // 检索与重排算子（多面棱柱检索核）
  | "pipeline"      // 离线加工算子（胶囊流式柱体）
  | "storage";      // 向量库 / 版本存储 / 记忆库（双层圆柱存储体）

export type EdgeKind =
  | "sync"          // 同步调用（实线贝塞尔弧）
  | "stream"        // WebSocket / StreamBus 实时流（高亮双色通道）
  | "build"         // 离线构建与索引落盘（虚线/琥珀色通道）
  | "fallback";     // 强制检索回退 / 协议降级（警示红橙保护通道）

export interface EngineeringMetric {
  label: string;    // 如 "混合检索 MRR"
  value: string;    // 如 "0.375 → 0.596"
  note?: string;    // 口径说明，如 "20题同条件对照（中文分词优化增益）"
}

export interface DesignQA {
  question: string; // 面试高频追问
  answer: string;   // 工程权衡与真实边界回答
}

export interface LayerSpec {
  id: string;
  order: number;           // 自顶向下排序 6 -> 0
  baseY: number;           // 默认三维空间 Y 坐标（如 +9, +6, +3, 0, -3, -6, -9）
  name: string;            // 如 "L4 智能体编排与路由层"
  enName: string;          // 如 "Orchestration & Routing Layer"
  color: string;           // 层主题色 HEX
  planeSize: [number, number]; // 分层半透明底座尺寸 [width, depth]
  responsibility: string;  // 一句话层职责边界
}

export interface ArchNodeSpec {
  id: string;
  layerId: string;
  name: string;
  shortLabel: string;      // 3D 场景悬浮短标签
  category: NodeCategory;
  localXZ: [number, number]; // 层平面局部 [x, z] 坐标（同层任意两点欧氏距离 >= 3.2）
  modulePath: string;      // 代码模块定位，如 "ml_tutor/runtime/orchestrator.py"
  techStack: string[];     // 技术标签
  summary: string;         // 核心职责说明
  implementationDetails: string[]; // 3~4 条关键工程实现要点
  metrics: EngineeringMetric[];    // 量化指标与严谨口径
  designQAs: DesignQA[];           // 面试高频设计拷问与回答
}

export interface ArchEdgeSpec {
  id: string;
  from: string;            // 源节点 ID
  to: string;              // 目标节点 ID
  kind: EdgeKind;
  label?: string;          // 调用语义标签，如 "StreamEvent (15类)"
}

export interface FlowStepSpec {
  stepNumber: number;
  title: string;           // 步骤标题
  description: string;     // 步骤解说
  activeNodes: string[];   // 高亮节点 ID 列表
  activeEdges: string[];   // 发射脉冲粒子的有向边 ID 列表
  focusNodeId?: string;    // 可选：自动引导相机轻度聚焦的关键节点
  payloadPreview?: {       // 数据契约载荷快照（展示在 HUD 底部/侧栏）
    protocol: string;      // 如 "WebSocket JSON / ToolResult / Manifest CAS"
    snippet: string;       // 精简结构化数据示例
  };
}

export interface FlowScenarioSpec {
  id: string;
  name: string;            // 剧本名称
  badge: string;           // 如 "核心在线链路" / "离线建库流水线" / "容错与防幻觉"
  accentColor: string;
  summary: string;
  steps: FlowStepSpec[];
}

export interface ArchitectureSpec {
  projectId: string;
  title: string;
  subtitle: string;
  version: string;
  overviewMetrics: EngineeringMetric[];
  layers: LayerSpec[];
  nodes: ArchNodeSpec[];
  edges: ArchEdgeSpec[];
  scenarios: FlowScenarioSpec[];
}
```

---

## 2. 三维空间几何、曲线与动画算法规范

### 2.1 空间分层与爆炸间距变换（Exploded View Math）
设层基准高度为 $y_{\text{base}}$，用户可调爆炸系数为 $k \in [0.75, 1.85]$（默认 $k = 1.0$）：
$$Y(L_i, k) = y_{\text{base}}(L_i) \cdot k$$
节点最终世界坐标为：
$$\mathbf{P}(\text{node}, k) = \bigl(x_{\text{local}},\; Y(\text{node.layer}, k) + h_{\text{offset}},\; z_{\text{local}}\bigr)$$
其中 $h_{\text{offset}} = 0.45$ 使几何体悬浮于半透明层底座上方。

### 2.2 三次贝塞尔有向空间连线（Cubic Bezier Edge Routing）
为防止同层或跨层直线穿过中间节点：
- **跨层有向边**（$\Delta y \neq 0$）：给定起点 $\mathbf{P}_0$ 与终点 $\mathbf{P}_3$，控制点取法向拉伸：
  $$\mathbf{P}_1 = \mathbf{P}_0 + (0,\; 0.45 \cdot \Delta y,\; 0), \quad \mathbf{P}_2 = \mathbf{P}_3 - (0,\; 0.45 \cdot \Delta y,\; 0)$$
- **同层水平有向边**（$\Delta y = 0$）：向上拱起弧高 $h_{\text{arc}} = 0.9$ 并沿垂直水平中垂线微偏 $0.4$ 单位，避免往返双向边重合：
  $$\mathbf{P}_1 = \mathbf{P}_0 + (0, h_{\text{arc}}, 0) + \mathbf{n}_{\perp}, \quad \mathbf{P}_2 = \mathbf{P}_3 + (0, h_{\text{arc}}, 0) + \mathbf{n}_{\perp}$$

### 2.3 60FPS 脉冲数据流粒子算法
当某条边 `edgeId` 处于当前剧本步骤的 `activeEdges` 中时，实例化 $M = 3$ 颗相位均匀错开的发光球体粒子：
$$t_m(\tau) = \bigl(\tau \cdot v_{\text{speed}} + \tfrac{m}{M}\bigr) \bmod 1.0, \quad m \in \{0, 1, 2\}$$
在 `useFrame` 中直接通过 `curve.getPointAt(t_m, targetVec3)` 更新粒子 `Mesh.position`，全程不触发 React 组件重渲染。

---

## 3. 旗舰作品三维架构建模：《基于教材证据约束的机器学习智能助教系统》

> **工程定位叙述规范**：聚焦《机器学习》（442 页、16 章）课程教学场景中“通用大模型回答无出处可核对、章节结构打碎、跨章概念关联弱”三大工程矛盾，完整展示从**扫描版教材离线六步可追溯建库**到**在线五路可插拔检索 + 标签协议循环 + 三层解耦记忆**的端到端智能助教系统架构。

### 3.1 七层空间布局规划（7 Layers）

| 层 ID | 层序 | 基准 $Y$ | 层名称 | 底座尺寸 `[W, D]` | 主题色 | 核心职责边界 |
| :--- | :---: | :---: | :--- | :---: | :---: | :--- |
| `L6-entry` | 6 | `+9.0` | **接入与多端交互层** | `[18, 9]` | `#38bdf8` | 承载课程学习交互台（4范式×24模型/代码实验/教材核对）、命令行与 SDK 入口 |
| `L5-gateway` | 5 | `+6.0` | **网关与实时事件流层** | `[18, 9]` | `#818cf8` | 统一封装 FastAPI REST 接口、WebSocket 全双工会话与 15 类 `StreamBus` 流式事件分发 |
| `L4-orchestration` | 4 | `+3.0` | **智能体编排与路由层** | `[18, 9]` | `#c084fc` | 会话生命周期管理、意图能力路由及适配本地小模型的四标签协议推理循环 |
| `L3-capability-tool` | 3 | `0.0` | **业务能力与安全工具层** | `[20, 10]` | `#f472b6` | 核心课程问答、论文 4 阶段 17 维拆解、AST 静态守卫代码沙箱与启动期工具契约漂移校验 |
| `L2-retrieval` | 2 | `-3.0` | **五路检索与证据约束层** | `[22, 10]` | `#34d399` | 请求级可切换五类检索策略、RRF 倒数排名融合、页码证据注入、强制检索回退与拒答降级 |
| `L1-knowledge-build` | 1 | `-6.0` | **离线建库与版本存储层** | `[22, 10]` | `#fbbf24` | 扫描教材六步加工（OCR→目录树→页文本→层级摘要→双索引→确定性图谱）与 Parent CAS 版本回滚 |
| `L0-model-memory` | 0 | `-9.0` | **模型运行时与三层记忆层** | `[20, 9]` | `#fb923c` | 本地 Ollama / 云端 LLM 与 768 维嵌入推理服务，及 L1→L2→L3 跨表面学习者个性化画像 |

### 3.2 十八个核心三维模块节点与坐标矩阵（18 Nodes，同层间距均 $\ge 3.5$）

| 节点 ID | 所属层 | 节点名称 | 类别 | 局部坐标 `[x, z]` | 代码模块路径 | 核心工程指标 / 关键机制 |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `web-workbench` | `L6-entry` | Next.js 课程与问答工作台 | `client` | `[-4.5, 0.0]` | `web/app/` | 4大机器学习范式×24经典模型、Cytoscape 43边依赖图谱、教材页码联动核对 |
| `cli-sdk-client` | `L6-entry` | Typer CLI & Python SDK | `client` | `[4.5, 0.0]` | `ml_tutor/cli/` | 支持知识库离线构建 (`--resume` 断点续跑)、批量检索评测与终端交互 |
| `fastapi-rest` | `L5-gateway` | FastAPI REST 业务网关 | `gateway` | `[-4.5, 0.0]` | `ml_tutor/api/routes/` | 封装知识库上传、版本管理、代码沙箱执行与历史查询等标准化 OpenAPI 接口 |
| `ws-streambus` | `L5-gateway` | WebSocket & StreamBus 总线 | `gateway` | `[4.5, 0.0]` | `ml_tutor/events/stream_bus.py` | `/api/v1/ws` 实时推送思考、工具调用、阶段切换、逐 Token 文本等 15 类事件 |
| `chat-orchestrator` | `L4-orchestration` | ChatOrchestrator 编排核心 | `orchestrator` | `[-4.0, 0.0]` | `ml_tutor/runtime/orchestrator.py` | 四标签协议推理循环（单轮上限 20 步），统筹上下文组装、记忆注入与异常隔离 |
| `capability-registry` | `L4-orchestration` | CapabilityRegistry 意图路由 | `orchestrator` | `[4.0, 0.0]` | `ml_tutor/runtime/registry.py` | 显式指定与关键词意图双模匹配，调度课程问答、深度求解、论文拆解与可视化 |
| `paper-course-cap` | `L3-capability-tool` | 论文17维拆解与课程能力包 | `capability` | `[-6.0, 0.0]` | `ml_tutor/capabilities/` | Extract→Analyze→Summarize→Report 四阶段流水线，17 维 JSON 结构化报告与正则回退解析 |
| `rag-core-tool` | `L3-capability-tool` | RAG 证据检索核心工具 | `capability` | `[-1.5, -1.8]` | `ml_tutor/tools/rag_tool.py` | 启动期 Schema 漂移校验；统一返回「教材片段正文 + 页码/章节结构化引用元数据」 |
| `ast-code-sandbox` | `L3-capability-tool` | AST ImportGuard 代码沙箱 | `capability` | `[3.0, 1.8]` | `ml_tutor/tools/code_executor.py` | AST 静态分析白名单（numpy/sklearn/torch）、阻断属性逃逸 + 10s/15s 子进程超时隔离 |
| `memory-rw-tool` | `L3-capability-tool` | Read/Write 记忆交互工具 | `capability` | `[6.8, -1.2]` | `ml_tutor/tools/memory_tool.py` | 按需读取 L3 四文档拼接画像或写入显式学习偏好，严格遵循“事实冲突以教材为准” |
| `dense-bm25-retrievers` | `L2-retrieval` | FAISS 向量 & 中文 BM25 检索簇 | `retriever` | `[-7.0, 0.5]` | `ml_tutor/services/rag/` | 768维 HNSW 语义检索 + 中文分词优化 BM25（20题同条件对照 BM25 MRR 达 `0.700`） |
| `hybrid-rrf-fusion` | `L2-retrieval` | Hybrid RRF 倒数排名融合器 | `retriever` | `[-2.2, -1.5]` | `ml_tutor/services/rag/fusion.py` | 双路 Top-10 经 RRF 融合取 Top-5 + 进程内索引复用与查询缓存，MRR 由 `0.375` 提升至 `0.596` |
| `hier-graph-retriever` | `L2-retrieval` | 层级摘要下钻 & 概念图谱检索器 | `retriever` | `[2.8, 1.5]` | `ml_tutor/knowledge/graph_retriever.py` | 章节摘要先定位再取原文 + 跨章概念关系扩展，多跳 7 题章节覆盖率由 `0.452` 提升至 `0.667` |
| `evidence-protocol-guard` | `L2-retrieval` | 证据注入与协议降级守卫 | `retriever` | `[7.5, -0.8]` | `ml_tutor/core/protocol_guard.py` | 未调工具强制触发检索回退、强制标注页码章节脚注、连续违规自动降级、无证据诚实拒答 |
| `ocr-toc-mapper` | `L1-knowledge-build` | RapidOCR & 书签章节树映射器 | `pipeline` | `[-6.8, 0.0]` | `ml_tutor/knowledge/ocr_mapper.py` | 442页扫描版教材入库 `429` 页；同页多小节歧义标记 `no_source` 宁缺毋滥，还原 `1,155` 片段 |
| `summary-graph-builder` | `L1-knowledge-build` | Map-Reduce 层级摘要与图谱构建器 | `pipeline` | `[0.0, 1.5]` | `ml_tutor/knowledge/builder.py` | 290+ 次调用生成 `129` 条摘要（JSONL 断点续跑）；确定性证据筛除 727 候选保留 `223` 实体 / `128` 关系 |
| `versioned-cas-store` | `L1-knowledge-build` | Parent CAS 版本化双索引存储 | `storage` | `[6.8, -0.5]` | `ml_tutor/knowledge/index_versioning.py` | `version-N` 不可变目录 + 清单签名哈希校验 + Parent CAS 原子发布与零停机一键回滚 |
| `llm-embed-runtime` | `L0-model-memory` | Ollama 本地 / 云端多模型推理底座 | `storage` | `[-4.2, 0.0]` | `ml_tutor/services/llm/` | 支持 `qwen2:7b`（4k上下文适配）/ OpenAI 兼容云端 API 切换 + `nomic-embed-text` 768维签名防漂移 |
| `l1-l2-l3-memory` | `L0-model-memory` | L1→L2→L3 跨表面学习者记忆库 | `storage` | `[4.2, 0.0]` | `ml_tutor/services/memory/` | 采集 7 类交互表面 ULID 事件 → 表面事实提炼 → 22 条绝对化表述质量守卫 → 4 份 L3 个性化画像 |

*(注：共 19 个高内聚三维节点，每个节点均映射自真实工程模块与测试实验报告，代码增量合计约 1.5 万行，配套 217 项通过测试。)*

---

## 4. 三条核心动态脉冲仿真剧本设计（Flow Scenarios）

### 剧本 1：`online-grounded-qa` —— 在线教材证据问答与 Hybrid RRF 检索链路
- **演示问题**：`“什么是版本空间（Version Space）？请结合教材给出定义与出处。”`
- **步骤拆解**：
  1. **WebSocket 会话发起**：`web-workbench` → `ws-streambus`，发送 `start_turn` 消息，建立流式事件订阅。
  2. **编排路由与个性化画像加载**：`ws-streambus` → `chat-orchestrator` → `capability-registry` & `memory-rw-tool` → `l1-l2-l3-memory`，识别课程问答意图，读取 L3 学习者掌握度画像（仅用于控制讲解节奏，不覆盖教材事实）。
  3. **触发 RAG 证据检索工具**：`chat-orchestrator` → `rag-core-tool`，解析标签协议工具请求并校验参数契约。
  4. **双路召回与 RRF 倒数排名融合**：`rag-core-tool` → `dense-bm25-retrievers` & `versioned-cas-store` → `hybrid-rrf-fusion`，并行执行 768 维向量检索与中文分词 BM25 检索，经 RRF 融合输出 Top-5 页级教材片段。
  5. **证据约束注入与生成**：`hybrid-rrf-fusion` → `evidence-protocol-guard` → `llm-embed-runtime`，将片段正文与结构化元数据 `p5《第1章 绪论 > 1.3 假设空间》` 注入上下文完成推理。
  6. **流式事件回传与页码核对渲染**：`chat-orchestrator` → `ws-streambus` → `web-workbench`，逐 Token 输出回答并渲染底部可点击展开的教材原文核对卡片。

### 剧本 2：`offline-textbook-pipeline` —— 442 页扫描教材离线六步建库与 Parent CAS 原子发布
- **演示场景**：维护者通过 CLI 导入无文本层的 442 页《机器学习》扫描版 PDF，构建可回滚的带页码知识库。
- **步骤拆解**：
  1. **扫描版逐页 OCR 与目录树页映射**：`cli-sdk-client` → `ocr-toc-mapper`，RapidOCR 提取 429 有效页，按书签建立 16 章层级树；遇到同页多小节边界歧义时显式标记 `no_source` 拒绝盲猜。
  2. **页文本还原与断点保护层级摘要**：`ocr-toc-mapper` → `summary-graph-builder` ↔ `llm-embed-runtime`，切分 1,155 个结构化片段，经 290+ 次模型调用自底向上生成 129 条摘要（JSONL 实时落盘支持 `--resume` 零重跑恢复）。
  3. **模型提议 + 确定性证据概念图谱抽取**：`summary-graph-builder` 对候选三元组执行原文逐字/主宾共现确定性核验，拒绝 727 条改写或无依据候选，保留 223 个实体与 128 条可核查关系。
  4. **双索引构建与 Parent CAS 原子发布**：`summary-graph-builder` → `versioned-cas-store`，校验 768 维嵌入签名哈希，写入 `version-N` 独立目录并通过 Parent CAS 原子切换生产指针，失败时旧版本毫发无损。

### 剧本 3：`fallback-honest-refusal` —— 漏调工具强制检索回退与教材外问题诚实拒答链路
- **演示问题**：`“教材里关于 Transformer 自注意力机制的缩放点积公式是什么？”`（周志华《机器学习》教材未涵盖内容）
- **步骤拆解**：
  1. **小模型首轮协议偏移检测**：`web-workbench` → `ws-streambus` → `chat-orchestrator` ↔ `llm-embed-runtime`，7B 本地模型首轮试图凭预训练记忆直接作答而未调用 `rag` 工具。
  2. **协议守卫拦截与强制检索回退**：`chat-orchestrator` → `evidence-protocol-guard` → `rag-core-tool` → `hybrid-rrf-fusion`，守卫拦截无依据输出，自动以原问题强制执行一次混合检索。
  3. **相关性阈值判定与诚实拒答输出**：`hybrid-rrf-fusion` → `evidence-protocol-guard` → `ws-streambus` → `web-workbench`，检索结果无任何 Transformer 相关教材证据，系统严格遵循“只依据教材证据作答”协议，明确告知“当前教材未涉及 Transformer 自注意力机制”而不编造页码出处。
