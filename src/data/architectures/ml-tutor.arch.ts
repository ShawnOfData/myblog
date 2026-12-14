import type { ArchitectureSpec } from "@/schemas/architecture.schema";

export const mlTutorArchSpec: ArchitectureSpec = {
  slug: "ml-tutor",
  title: "基于教材证据约束的机器学习智能助教系统",
  oneLiner:
    "面向 442 页《机器学习》课程教材的可核对问答与代码实训 Agent 系统：将扫描版教材转化为带页码与确定性图谱的知识库，确保每次作答均可精确核对章节出处。",
  problemStatement:
    "通用大模型解答《机器学习》（16 章、概念跨章复现）课程问题时存在三大痛点：① 回答依据不可被师生核对出处；② 扁平切块破坏整书章节层级结构；③ 跨章节概念关联（如第 2 章过拟合定义、第 4 章决策树剪枝、第 5 章早停）检索召回弱。",
  coreApproach:
    "采用「离线六步可追溯建库 → 在线五路可插拔检索 → 标签协议受控推理与无证据诚实拒答」三层闭环架构，并用三层解耦记忆控制个性化讲解节奏而不污染教材事实。",
  period: "2026.04 – 2026.06",
  role: "核心架构设计与研发负责人",
  heroMetrics: [
    {
      label: "核心研发代码与单测",
      value: "~1.5万行 / 217项",
      detail: "知识建库 8k 行 + 检索服务 6k 行 + 评测框架 0.8k 行，聚焦测试全部通过",
    },
    {
      label: "教材结构化建库产物",
      value: "429页 / 1,155片段",
      detail: "生成 129 条自底向上章节摘要，抽取 223 个概念实体与 128 条确定性关系",
    },
    {
      label: "混合检索 MRR 提升",
      value: "0.375 → 0.596",
      detail: "20 题同条件对照：优化中文分词 BM25（单路 MRR 0.700）与 RRF 倒数排名融合",
    },
    {
      label: "多跳跨章覆盖率",
      value: "0.452 → 0.667",
      detail: "结合章节摘要下钻与概念图谱关系扩展，显著改善跨章节关联概念召回",
    },
  ],
  insights: [
    {
      id: "ins-hybrid-mrr",
      badge: "MRR +58.9%",
      badgeTone: "emerald",
      moduleLabel: "五路检索引擎",
      title: "中文分词重构驱动混合检索跃升",
      description:
        "修复默认分词切碎复合术语问题，结合 768 维向量与 RRF 倒数排名融合，20 题同条件 MRR 由 0.375 提升至 0.596（单路 BM25 达 0.700）。",
      targetMacroId: "rag-engine",
      targetSubId: "hybrid-rrf",
      relatedEdgeIds: ["e-gateway-rag", "e-rag-kb"],
    },
    {
      id: "ins-protocol-guard",
      badge: "防幻觉护栏",
      badgeTone: "rose",
      moduleLabel: "证据协议守卫",
      title: "漏调强制检索回退与零伪造页码",
      description:
        "拦截本地 7B 模型跳过工具直接凭印象作答行为，自动触发强制混合检索；无教材证据时诚实声明“教材未涉及”。",
      targetMacroId: "rag-engine",
      targetSubId: "evidence-guard",
      relatedEdgeIds: ["e-guard-fallback", "e-gateway-rag"],
    },
    {
      id: "ins-deterministic-kg",
      badge: "数据严谨性",
      badgeTone: "amber",
      moduleLabel: "教材离线建库",
      title: "筛除 727 条不可核查图谱候选",
      description:
        "坚持“模型提议三元组 + 系统原文逐字/同句共现核验”，仅保留 128 条 100% 可回溯至教材页码的概念关系，多跳覆盖率提升至 0.667。",
      targetMacroId: "kb-pipeline",
      targetSubId: "deterministic-kg",
      relatedEdgeIds: ["e-kb-model", "e-rag-kb"],
    },
    {
      id: "ins-cas-memory",
      badge: "可靠交付",
      badgeTone: "blue",
      moduleLabel: "版本库与记忆底座",
      title: "Parent CAS 零停机发布与记忆事实隔离",
      description:
        "290+ 次摘要调用支持 JSONL 断点续跑与 version-N 原子回滚；L1-L3 学习者画像遵循“只管怎么讲，事实冲突服从教材”。",
      targetMacroId: "model-memory",
      targetSubId: "memory-boundary-guard",
      relatedEdgeIds: ["e-gateway-model"],
    },
  ],
  macroModules: [
    {
      id: "client-tier",
      order: 1,
      code: "01",
      gradeBadge: "A · 4范式×24模型",
      figurineKind: "chart",
      zoneFill: "#FFF6ED",
      zoneBorder: "#E08B4F",
      name: "多端学习工作台",
      subtitle: "Next.js 课程交互台 / 代码沙箱 / CLI",
      accentColor: "#D97706",
      position: [-6.1, 0, -0.5],
      position2D: [40, 60],
      headlineMetric: "4范式×24模型 + 页码一键核对",
      summary:
        "面向学生与课程维护者的统一交互入口：集成知识问答、24 个经典机器学习模型交互学习、在线调参代码实验以及离线建库 CLI。",
      techStack: ["Next.js 14", "React", "TypeScript", "KaTeX", "CodeMirror", "Typer CLI"],
      subModules: [
        {
          id: "nextjs-course-ui",
          name: "课程学习与教材核对台",
          roleTag: "前端交互",
          offsetXYZ: [-1.75, 1.35, -0.9],
          modulePath: "web/app/course/",
          metricBadge: "4范式 × 24模型",
          summary:
            "组织监督/无监督/概率/集成四大范式与 43 条前置依赖图谱，点击回答末尾页码即可联动打开对应教材章节核对。",
          details: [
            "集成 KaTeX 数学公式渲染、原理推导卡片与课后即时测验反馈",
            "流式展示 Agent 思考折叠区、工具调用状态与结构化教材出处卡片",
          ],
        },
        {
          id: "ast-code-sandbox",
          name: "AST 静态守卫代码沙箱",
          roleTag: "安全实训",
          offsetXYZ: [0.0, 1.55, -1.75],
          modulePath: "ml_tutor/tools/code_executor.py",
          metricBadge: "AST 白名单 + 子进程隔离",
          summary:
            "支持学生在页面调整超参数滑块并实时运行 sklearn / numpy / pytorch 实验代码，回传标准输出与图表。",
          details: [
            "执行前通过 AST 静态语法树校验 import 白名单，阻断 open/eval/os/socket 及原型链逃逸",
            "独立临时工作目录与 10s/15s 子进程超时熔断，防止死循环拖垮主服务",
          ],
        },
        {
          id: "cli-eval-entry",
          name: "Typer CLI 与评测终端",
          roleTag: "工程运维",
          offsetXYZ: [-1.6, 1.35, 0.95],
          modulePath: "ml_tutor/cli/",
          metricBadge: "--resume 断点续跑",
          summary:
            "提供知识库构建、索引版本回滚以及离线检索基准集批量回归测试的命令行工具。",
          details: [
            "支持长耗时教材摘要构建中断后通过 --resume 跳过已完成节点零重跑恢复",
            "一键输出各检索策略在单跳与多跳题集上的 MRR、Recall@K 与章节覆盖率报表",
          ],
        },
      ],
      interviewQAs: [
        {
          question: "在线代码实验沙箱如何防止恶意代码攻击宿主机？",
          answer:
            "采用静态 AST 导入守卫（仅放行 numpy/sklearn/matplotlib 等教学白名单库，拦截危险内置函数与双下划线属性逃逸）配合独立子进程工作目录和硬超时强杀机制。",
        },
      ],
    },
    {
      id: "agent-gateway",
      order: 2,
      code: "02",
      gradeBadge: "A+ · 核心编排",
      figurineKind: "console",
      zoneFill: "#EEF6F0",
      zoneBorder: "#5B9A68",
      name: "Agent 编排中心",
      subtitle: "FastAPI / StreamBus / 四标签协议循环",
      accentColor: "#15803D",
      position: [0, 0, 0],
      position2D: [340, 175],
      headlineMetric: "15类流式事件 / 20步受控循环",
      summary:
        "全系统的中央调度枢纽：通过全双工事件总线推送实时思考进展，并用结构化标签协议让无原生工具调用能力的本地 7B 模型也能稳定调度工具。",
      techStack: ["FastAPI", "WebSocket", "StreamBus", "ChatOrchestrator", "Schema Drift Check"],
      subModules: [
        {
          id: "ws-stream-bus",
          name: "FastAPI & StreamBus 总线",
          roleTag: "实时通信",
          offsetXYZ: [-1.65, 1.45, -0.75],
          modulePath: "ml_tutor/events/stream_bus.py",
          metricBadge: "15 类实时事件",
          summary:
            "封装 RESTful 接口与 /api/v1/ws 长连接，将阶段切换、工具调用、思考流与逐 Token 文本统一编码推送。",
          details: [
            "自动生成标准化 OpenAPI 文档，支撑 Web、CLI 与轻量端统一接入",
            "单次会话独立 StreamBus 实例，保证多并发连接事件严格隔离",
          ],
        },
        {
          id: "chat-orchestrator",
          name: "ChatOrchestrator 协议循环",
          roleTag: "Agent 内核",
          offsetXYZ: [0.0, 1.65, -1.65],
          modulePath: "ml_tutor/runtime/orchestrator.py",
          metricBadge: "单轮上限 20 步",
          summary:
            "驱动「思考 → 工具调用 → 观察证据 → 组织带页码回答」的受控循环，并在启动期自动执行工具 Schema 漂移校验。",
          details: [
            "针对本地 7B 模型 4k 上下文与无原生 Function Calling 限制，设计首行约束四标签协议",
            "内置协议修正提示与循环步数熔断，彻底解决思考面板死循环输出问题",
          ],
        },
        {
          id: "capability-router",
          name: "意图路由与论文17维拆解",
          roleTag: "能力扩展",
          offsetXYZ: [1.65, 1.45, -0.75],
          modulePath: "ml_tutor/capabilities/",
          metricBadge: "4 阶段 17 维报告",
          summary:
            "支持显式能力指定与关键词意图自动匹配，除课程问答外还提供 PDF/arXiv 论文四阶段结构化拆解能力。",
          details: [
            "论文拆解按 Extracting → Analyzing → Summarizing → Reporting 四阶段输出 17 维 JSON 与精炼摘要",
            "JSON 解析内置去代码块围栏与正则回退机制，提升小模型结构化输出鲁棒性",
          ],
        },
      ],
      interviewQAs: [
        {
          question: "为什么不直接依赖大模型的原生 Function Calling，而要设计标签协议循环？",
          answer:
            "教学离线环境常需运行本地 7B 模型（如 qwen2:7b），其原生工具调用稳定性差且上下文仅 4k。通过精简标签协议 + 启动期工具契约校验 + 违规修正/降级状态机，使本地小模型与云端大模型共享同一套高可靠编排内核。",
        },
      ],
    },
    {
      id: "rag-engine",
      order: 3,
      code: "03",
      gradeBadge: "A+ · MRR 0.596",
      figurineKind: "clipboard",
      zoneFill: "#F4F1FF",
      zoneBorder: "#8B7AE8",
      name: "五路检索引擎",
      subtitle: "向量 / 中文BM25 / RRF / 图谱 + 证据守卫",
      accentColor: "#6D28D9",
      position: [-0.5, 0, -6.1],
      position2D: [650, 60],
      headlineMetric: "MRR 0.375→0.596 / 页码级可追溯",
      summary:
        "在线问答的核心检索引擎：同一入口下支持请求级切换五种检索策略，并通过证据协议守卫确保“有据必标页码、漏调强制回退、无据诚实拒答”。",
      techStack: ["FAISS HNSW", "中文分词 BM25", "RRF 融合", "层级与图谱检索", "LRU 缓存"],
      subModules: [
        {
          id: "dense-bm25-search",
          name: "FAISS 向量 & 中文 BM25",
          roleTag: "双路召回",
          offsetXYZ: [-1.85, 1.4, -0.6],
          modulePath: "ml_tutor/services/rag/",
          metricBadge: "BM25 MRR 0.700",
          summary:
            "768 维语义向量捕捉概念同义表达，定制中文分词的 BM25 精准命中教材专有术语与公式符号。",
          details: [
            "修复默认英文分词导致中文术语切碎的问题，使混合检索 MRR 从 0.375 跃升至 0.596",
            "进程内索引常驻复用 + 查询结果 LRU 缓存，显著削减重复检索尾延迟",
          ],
        },
        {
          id: "hybrid-rrf",
          name: "Hybrid RRF 排名融合器",
          roleTag: "多路融合",
          offsetXYZ: [-0.6, 1.6, -1.7],
          modulePath: "ml_tutor/services/rag/fusion.py",
          metricBadge: "MRR 0.375 → 0.596",
          summary:
            "对向量 Top-10 与 BM25 Top-10 执行倒数排名融合（Reciprocal Rank Fusion），稳健合并异构分值。",
          details: [
            "消除余弦相似度与 BM25 TF-IDF 无界得分量纲不一致问题",
            "统一封装片段正文、教材页码与所属章节路径，返回结构化来源列表",
          ],
        },
        {
          id: "hier-graph-search",
          name: "层级摘要 & 概念图谱检索",
          roleTag: "跨章多跳",
          offsetXYZ: [0.95, 1.6, -1.4],
          modulePath: "ml_tutor/knowledge/graph_retriever.py",
          metricBadge: "多跳覆盖 0.452 → 0.667",
          summary:
            "先检索章节摘要锁定候选小节再取原文，或沿概念关系图谱跨章节扩展关联知识点。",
          details: [
            "专门解决“同一概念分散在不同章节对比”的多跳课程问题",
            "评测报告严格区分实体精确命中与章节级覆盖增益，保证实验口径诚实可复算",
          ],
        },
        {
          id: "evidence-guard",
          name: "证据注入与协议降级守卫",
          roleTag: "防幻觉护栏",
          offsetXYZ: [1.85, 1.4, 0.25],
          modulePath: "ml_tutor/core/protocol_guard.py",
          metricBadge: "强制检索 + 诚实拒答",
          summary:
            "拦截未检索直接编造的行为，强制要求回答附带教材页码与小节出处，无相关证据时明确告知“教材未涉及”。",
          details: [
            "若模型首轮未调用检索工具，守卫自动以原问题触发一次强制检索回退",
            "连续违反标签协议自动平滑降级，保障前端始终收到合法可读响应",
          ],
        },
      ],
      interviewQAs: [
        {
          question: "为什么不把整本 442 页教材直接塞进长上下文模型，而要做五路检索？",
          answer:
            "一方面离线部署的本地模型上下文窗口有限（4k）且长上下文首字延迟极高；更核心的是教学场景要求“精确可核对”——学生需要立刻看到结论出自第 126 页 6.3 节并对照原文，结构化检索与页码元数据注入是长上下文黑盒复述无法替代的。",
        },
        {
          question: "图谱检索的 Recall 比混合检索高，能直接说 Graph-RAG 更准吗？",
          answer:
            "不能简单下这个结论。图检索命中实体后会扩展拉入对应小节片段，约一半收益来自章节级覆盖扩大。因此在工程评测中我坚持“同条件分项对照”，针对精确定义优先用混合检索，针对跨章对比按需切换层级/图谱检索。",
        },
      ],
    },
    {
      id: "kb-pipeline",
      order: 4,
      code: "04",
      gradeBadge: "A · 429页 · CAS",
      figurineKind: "vault",
      zoneFill: "#EEF5FF",
      zoneBorder: "#528BFF",
      name: "教材离线建库底座",
      subtitle: "六步可追溯加工 / 确定性图谱 / CAS版本库",
      accentColor: "#2563EB",
      position: [6.0, 0, -0.3],
      position2D: [650, 310],
      headlineMetric: "429页入库 / 剔除727条不可核查关系",
      summary:
        "将无文本层的 442 页扫描版教材转化为高可靠结构化知识底座：涵盖 OCR、书签目录映射、自底向上摘要、确定性概念图谱抽取与不可变版本存储。",
      techStack: ["RapidOCR (ONNX)", "LlamaIndex", "Map-Reduce 摘要", "确定性证据核验", "Parent CAS"],
      subModules: [
        {
          id: "ocr-toc-tree",
          name: "RapidOCR & 书签章节树",
          roleTag: "Step 1-3",
          offsetXYZ: [-1.85, 1.4, -0.5],
          modulePath: "ml_tutor/knowledge/ocr_mapper.py",
          metricBadge: "429/442页 · 歧义不盲猜",
          summary:
            "对扫描版 PDF 逐页 OCR 并按书签构建 16 章目录树，精确还原 1,155 个带页码与章节路径的文本片段。",
          details: [
            "工程原则「歧义不强行推断」：当两个小节书签落在同一页无法可靠切分边界时，显式标记 no_source 宁缺毋滥，绝不把内容错归他节",
          ],
        },
        {
          id: "mapreduce-summary",
          name: "Map-Reduce 层级摘要",
          roleTag: "Step 4",
          offsetXYZ: [-0.6, 1.6, 1.5],
          modulePath: "ml_tutor/knowledge/builder.py",
          metricBadge: "129 条摘要 · 断点保护",
          summary:
            "经 290+ 次模型调用自小节向章逐级归纳 129 条结构化摘要，构建原文与摘要双索引。",
          details: [
            "昂贵产物保护：每次 LLM 调用结果先实时追加写入 JSONL，再构建索引，中途失败重启 --resume 零重复调用",
          ],
        },
        {
          id: "deterministic-kg",
          name: "确定性证据概念图谱",
          roleTag: "Step 6",
          offsetXYZ: [0.95, 1.6, 1.3],
          modulePath: "ml_tutor/knowledge/kg_extractor.py",
          metricBadge: "128 关系 / 拒 727 候选",
          summary:
            "采用「模型提议三元组 + 系统确定性证据句校验」机制，杜绝大模型改写原句产生虚假知识图谱。",
          details: [
            "仅当证据句在原文逐字命中或主宾实体同句共现时才予入库，全书严苛筛除 727 条不可核查候选，保留 223 实体与 128 条可追溯关系",
          ],
        },
        {
          id: "parent-cas-store",
          name: "Parent CAS 不可变版本库",
          roleTag: "Step 5 · 存储",
          offsetXYZ: [1.85, 1.4, -0.3],
          modulePath: "ml_tutor/knowledge/index_versioning.py",
          metricBadge: "version-N 原子回滚",
          summary:
            "每次建库写入独立 version-N 目录并校验 768 维嵌入模型签名哈希，通过 Parent CAS 原子切换线上版本。",
          details: [
            "预留 → 构建 → 清单哈希校验 → CAS 切换指针，构建失败不影响线上正在服务的旧版本索引，支持秒级回滚",
          ],
        },
      ],
      interviewQAs: [
        {
          question: "离线建库过程中最能体现你工程严谨性的设计是什么？",
          answer:
            "三点：① 书签同页歧义显式标记 no_source 宁缺毋滥；② 290+ 次摘要调用采用 JSONL 预写日志 + --resume 断点续跑 + Parent CAS 原子发布，两次构建中断一次都没重跑 LLM；③ 图谱抽取坚持“模型提议 + 确定性原文校验”，宁可拒掉 727 条候选也只留 128 条 100% 可核查关系。",
        },
      ],
    },
    {
      id: "model-memory",
      order: 5,
      code: "05",
      gradeBadge: "B+ · L1-L3 画像",
      figurineKind: "analytics",
      zoneFill: "#ECFDF5",
      zoneBorder: "#34A87A",
      name: "多模型与三层记忆",
      subtitle: "Ollama 本地/云端切换 + 学习者画像",
      accentColor: "#047857",
      position: [-0.3, 0, 6.0],
      position2D: [340, 340],
      headlineMetric: "768维签名防漂移 + 记忆事实隔离",
      summary:
        "支撑全系统的模型推理与个性化教学底座：无缝切换本地私有模型与云端 API，并通过三层记忆流水线记住学生的薄弱点与讲解偏好。",
      techStack: ["Ollama (qwen2:7b)", "nomic-embed-text (768d)", "OpenAI 兼容 API", "L1/L2/L3 记忆库"],
      subModules: [
        {
          id: "hybrid-llm-runtime",
          name: "本地与云端多模型适配层",
          roleTag: "推理运行时",
          offsetXYZ: [1.65, 1.4, -0.95],
          modulePath: "ml_tutor/services/llm/",
          metricBadge: "768维嵌入签名强校验",
          summary:
            "统一封装本地 Ollama 与云端兼容接口，并对向量库绑定嵌入模型签名，维度或模型不匹配时自动失败关闭（Fail-Closed）。",
          details: [
            "满足高校教材不出本机的隐私离线运行要求，亦可一键切换 DeepSeek/OpenAI 等云端模型获得更强推理速度",
          ],
        },
        {
          id: "l1-l2-l3-memory",
          name: "L1→L2→L3 学习者记忆",
          roleTag: "个性化画像",
          offsetXYZ: [1.7, 1.55, 0.75],
          modulePath: "ml_tutor/services/memory/",
          metricBadge: "7表面 · 22条质量守卫",
          summary:
            "从对话、测验、笔记等 7 个交互表面采集 L1 事件，增量提炼 L2 事实并汇总为 L3 学习水平与近期动态画像。",
          details: [
            "基于 ID-set 差集只对新增交互调用 LLM 提炼，内置 22 类绝对化表述质量守卫与行级证据审计去重",
          ],
        },
        {
          id: "memory-boundary-guard",
          name: "记忆与教材事实隔离守卫",
          roleTag: "记忆边界",
          offsetXYZ: [-0.2, 1.4, 1.65],
          modulePath: "ml_tutor/tools/memory_tool.py",
          metricBadge: "只管怎么讲 · 不管讲什么",
          summary:
            "严格约束记忆的使用边界：学习者画像仅用于调节举例深浅与讲解节奏，事实性定义与公式一律以教材检索证据为准。",
          details: [
            "在系统提示词契约中显式规定“当历史记忆与教材原文证据冲突时无条件服从教材”，防止错误历史对话污染知识回答",
          ],
        },
      ],
      interviewQAs: [
        {
          question: "引入用户长期记忆后，如果学生之前理解错了，记忆会不会污染后续回答？",
          answer:
            "设计之初就确立了「记忆只管怎么讲（教学深度、类比节奏），不管讲什么（学科事实）」的铁律。知识性结论必须来自 03 检索引擎召回的教材证据，且提示词协议显式规定冲突时以教材原文为准，同时支持按用户目录一键审计或清空记忆。",
        },
      ],
    },
  ],
  edges: [
    {
      id: "e-client-gateway",
      from: "client-tier",
      to: "agent-gateway",
      label: "提问 & 流式事件",
      kind: "primary",
      arcHeight: 0.08,
    },
    {
      id: "e-gateway-rag",
      from: "agent-gateway",
      to: "rag-engine",
      label: "调度五路检索",
      kind: "primary",
      arcHeight: 0.08,
    },
    {
      id: "e-guard-fallback",
      from: "rag-engine",
      to: "agent-gateway",
      label: "页码证据 / 强制回退",
      kind: "fallback",
      arcHeight: 0.08,
    },
    {
      id: "e-rag-kb",
      from: "rag-engine",
      to: "kb-pipeline",
      label: "读取 version-N 索引",
      kind: "index",
      arcHeight: 0.12,
    },
    {
      id: "e-gateway-model",
      from: "agent-gateway",
      to: "model-memory",
      label: "推理 & L3 画像",
      kind: "primary",
      arcHeight: 0.08,
    },
    {
      id: "e-kb-model",
      from: "kb-pipeline",
      to: "model-memory",
      label: "768维嵌入与摘要",
      kind: "index",
      arcHeight: 0.08,
    },
    {
      id: "e-client-kb",
      from: "client-tier",
      to: "model-memory",
      label: "偏好与学习记录",
      kind: "index",
      arcHeight: 0.08,
    },
  ],
  scenarios: [
    {
      id: "online-qa",
      name: "在线教材证据问答",
      badge: "核心主链路",
      summary: "演示学生提问“什么是版本空间？”如何完成混合检索并输出带精确页码的可核对回答。",
      steps: [
        {
          title: "1. 学生发起提问并建立流式会话",
          description: "学生在课程工作台输入问题，经 WebSocket 发送至编排中心，实时订阅思考与工具状态事件。",
          activeMacroIds: ["client-tier", "agent-gateway"],
          activeEdgeIds: ["e-client-gateway"],
          highlightSubIds: ["nextjs-course-ui", "ws-stream-bus"],
          payloadHint: 'WS start_turn: { query: "什么是版本空间？", kb: "ml-textbook" }',
        },
        {
          title: "2. 加载学习者画像并路由五路检索",
          description: "ChatOrchestrator 读取 L3 学习画像调节讲解深度，并解析标签协议调度五路检索引擎。",
          activeMacroIds: ["agent-gateway", "model-memory", "rag-engine"],
          activeEdgeIds: ["e-gateway-model", "e-gateway-rag"],
          highlightSubIds: ["chat-orchestrator", "l1-l2-l3-memory"],
          payloadHint: "<tool_call> rag_search(query='版本空间 定义 假设空间', strategy='hybrid') </tool_call>",
        },
        {
          title: "3. 向量 + 中文 BM25 双路召回与 RRF 融合",
          description: "从 version-N 版本库并行检索 768 维语义向量与中文分词 BM25，经 RRF 融合输出 Top-5 页级证据。",
          activeMacroIds: ["rag-engine", "kb-pipeline"],
          activeEdgeIds: ["e-rag-kb", "e-guard-fallback"],
          highlightSubIds: ["dense-bm25-search", "hybrid-rrf", "parent-cas-store"],
          payloadHint: "Top-1 Hit: p.5 《第1章 绪论 > 1.3 假设空间》(RRF score: 0.0328)",
        },
        {
          title: "4. 证据约束推理与页码联动核对",
          description: "结合教材原文片段生成逐 Token 回答，末尾附精确页码出处，学生点击即可展开原书段落核对。",
          activeMacroIds: ["agent-gateway", "model-memory", "client-tier"],
          activeEdgeIds: ["e-gateway-model", "e-client-gateway"],
          highlightSubIds: ["evidence-guard", "nextjs-course-ui"],
          payloadHint: "依据：p.5《第1章 绪论 > 1.3 假设空间》— 与训练集一致的假设集合称为版本空间",
        },
      ],
    },
    {
      id: "offline-build",
      name: "442页扫描教材离线建库",
      badge: "数据工程链路",
      summary: "演示无文本层的扫描版 PDF 如何经六步加工与确定性校验原子发布为线上知识库。",
      steps: [
        {
          title: "1. CLI 触发扫描版 OCR 与目录树映射",
          description: "通过编排入口启动离线建库任务：RapidOCR 提取 429 有效页，按书签构建 16 章目录树，同页歧义显式隔离。",
          activeMacroIds: ["client-tier", "agent-gateway", "kb-pipeline"],
          activeEdgeIds: ["e-client-gateway"],
          highlightSubIds: ["cli-eval-entry", "ocr-toc-tree"],
          payloadHint: "OCR Pages: 429/442 | Reconstructed Chunks: 1,155 | Ambiguous Sections: isolated",
        },
        {
          title: "2. 断点保护层级摘要与确定性概念图谱",
          description: "调用模型底座生成 129 条自底向上摘要（JSONL 实时落盘），并通过原文确定性校验保留 128 条可核查关系。",
          activeMacroIds: ["kb-pipeline", "model-memory"],
          activeEdgeIds: ["e-kb-model"],
          highlightSubIds: ["mapreduce-summary", "deterministic-kg", "hybrid-llm-runtime"],
          payloadHint: "Summaries: 129 (--resume safe) | KG Triples: 128 verified (727 unverified rejected)",
        },
        {
          title: "3. 双索引签名校验与 Parent CAS 原子发布",
          description: "校验 768 维嵌入签名，写入独立 version-N 目录并原子切换指针，线上检索引擎零停机平滑生效。",
          activeMacroIds: ["kb-pipeline", "rag-engine"],
          activeEdgeIds: ["e-rag-kb"],
          highlightSubIds: ["parent-cas-store", "hybrid-rrf"],
          payloadHint: "CAS Publish: version-3 -> version-4 (embed_sig=nomic-768-sha256:verified)",
        },
      ],
    },
    {
      id: "honest-refusal",
      name: "漏调强制回退与诚实拒答",
      badge: "防幻觉容错",
      summary: "演示当学生提问教材未收录知识点且小模型漏调工具时，系统如何拦截幻觉并诚实拒答。",
      steps: [
        {
          title: "1. 提问教材范围外概念",
          description: "学生提问“教材中 Transformer 自注意力公式是什么？”（传统机器学习教材未包含该章节）。",
          activeMacroIds: ["client-tier", "agent-gateway"],
          activeEdgeIds: ["e-client-gateway"],
          highlightSubIds: ["chat-orchestrator"],
          payloadHint: 'Query: "教材里 Transformer 自注意力的缩放点积公式？"',
        },
        {
          title: "2. 协议守卫拦截无依据直答并强制回退检索",
          description: "7B 模型首轮试图跳过工具凭预训练记忆作答；协议守卫立即拦截，自动触发一次强制混合检索。",
          activeMacroIds: ["agent-gateway", "rag-engine", "kb-pipeline"],
          activeEdgeIds: ["e-gateway-rag", "e-rag-kb", "e-guard-fallback"],
          highlightSubIds: ["evidence-guard", "hybrid-rrf"],
          payloadHint: "ProtocolGuard: missing tool_call detected -> trigger forced_rag_fallback()",
        },
        {
          title: "3. 零有效教材证据判定与诚实拒答",
          description: "检索未命中相关教材页码，系统严格遵守证据约束协议输出“当前教材未涉及该内容”，绝不伪造页码。",
          activeMacroIds: ["rag-engine", "agent-gateway", "client-tier"],
          activeEdgeIds: ["e-guard-fallback", "e-client-gateway"],
          highlightSubIds: ["evidence-guard", "nextjs-course-ui"],
          payloadHint: "Response: 当前《机器学习》教材未涉及 Transformer 自注意力公式（零伪造页码引用）",
        },
      ],
    },
  ],
  benchmarks: [
    {
      strategy: "关键词检索（中文分词优化 BM25）",
      keyMetric: "单跳 20 题 MRR = 0.700",
      strength: "教材专有术语、算法名与公式符号精确匹配能力最强",
      boundaryNote: "对口语化同义提问敏感，需与语义向量互补",
    },
    {
      strategy: "混合检索（FAISS 768d + BM25 RRF 融合）",
      keyMetric: "MRR 0.375 → 0.596（+58.9%）",
      strength: "兼顾同义表达与专业术语，作为系统默认主力在线检索策略",
      boundaryNote: "核心增益来自修复中文分词切碎问题与异构分值 RRF 融合",
    },
    {
      strategy: "层级摘要下钻检索（章/节摘要 → 原文片段）",
      keyMetric: "高章节级召回覆盖",
      strength: "适合宏观章节脉络梳理与综合性归纳提问",
      boundaryNote: "细粒度页级排序精度弱于混合检索，按提问类型切换使用",
    },
    {
      strategy: "概念图谱扩展检索（223 实体 / 128 确定性关系）",
      keyMetric: "多跳 7 题章节覆盖率 0.452 → 0.667",
      strength: "能把跨章复现的关联概念（如过拟合→剪枝→早停）拉入同一上下文",
      boundaryNote: "同条件 Recall@5 达 0.371，其中包含章节级扩展覆盖增益，报告中严格注明口径",
    },
  ],
};
