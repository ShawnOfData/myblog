const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const withBasePath = (path: string) =>
  `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;

export type RoleTrackKey = "ai_python" | "java_fullstack" | "qa_ops";

export interface RoleTrackProfile {
  key: RoleTrackKey;
  label: string;
  targetRoles: string;
  tagline: string;
  resumePdfPath: string;
  resumeDownloadName: string;
  coreSkills: string[];
  highlightedAchievements: string[];
}

export const candidateProfile = {
  name: "刘朔",
  cohort: "2027 届本科（大四在读 · 可校招全职 / 提前实习转正）",
  school: "河北地质大学",
  major: "数据科学与大数据技术（GPA 专业前 10%）",
  targetCities: ["石家庄（及河北周边）", "北京", "天津"],
  phone: "13323270408",
  email: "2742174166@qq.com",
  photoPath: withBasePath("/photo.jpg"),
  awards: [
    "第十六届蓝桥杯全国软件和信息技术专业人才大赛 本科组省级三等奖",
    "2025 年河北省大数据应用创新大赛 本科组二等奖",
    "“挑战杯”全国大学生课外学术科技作品竞赛 国家级立项",
    "软件著作权全套申请材料已提交（退役大学生士兵管理系统）",
  ],
  secondaryProjects: [
    {
      slug: "veteran-management-platform",
      title: "退役大学生士兵综合服务与积分制管理平台",
      period: "2026.04 – 2026.06",
      role: "项目负责人（从 0 到 1 落地服务 200+ 用户）",
      techStack: [
        "Spring Boot",
        "MyBatis-Plus",
        "MySQL 8.0",
        "Redis",
        "Spring Security + JWT",
        "Vue 3 + Element Plus",
        "Docker Compose + Nginx",
        "JMeter",
      ],
      summary:
        "面向高校退役大学生群体的档案认定、积分自动核发、荣誉排行、PDF 简历在线生成与 AI 个人画像综合平台，实现全流程线上化闭环交付。",
      highlights: [
        "独立完成数据库建模与 30+ 后端核心接口开发，设计 JWT + Redis 双端隔离鉴权与 60 秒 10 次接口防刷限流；",
        "编写 JMeter 基准/阶梯/峰值等 6 类压测脚本，定位 80 并发下数据库连接池瓶颈，扩池与限流调优后读接口稳定支撑 7,000+ QPS；",
        "通过 Nginx + Docker Compose 全量容器化上线服务 200+ 真实用户，独立整理源码与操作说明书提交软件著作权申请。",
      ],
    },
    {
      slug: "archprism-portfolio",
      title: "ArchPrism —— 渐进式 3D 架构可视化个人作品集与工程博客系统",
      period: "2026.12",
      role: "独立设计与全流程工程开发",
      techStack: [
        "Next.js 14 (SSG)",
        "TypeScript",
        "React Three Fiber / Drei",
        "React Flow (@xyflow/react)",
        "Zustand",
        "Zod",
        "Vitest + GitHub Actions CI",
      ],
      summary:
        "严格遵循 SRS → SAD/ADR → DSL 契约测试 → CI 静态导出的规范软件工程流程构建，用两级渐进式 3D/2D 双模拓扑直观呈现复杂软件系统架构。",
      highlights: [
        "设计「首屏 5 模块极简全景 + 点击原位下钻展开子算子」的领域无关两级架构 DSL，支持多剧本数据流脉冲回放与 WebGL 无损 2D 降级；",
        "利用 Zod + Vitest 实现三维节点空间防碰撞距离断言、边引用完整性与状态机单测门禁，纯静态导出零服务器成本托管。",
      ],
    },
  ],
  tracks: {
    ai_python: {
      key: "ai_python",
      label: "AI 应用 / Agent / Python",
      targetRoles: "AI 应用工程师 · Agent 开发 · RAG / Python 后端开发",
      tagline:
        "专注可核对、可评测、可落地的 RAG 知识库与受控 Agent 编排系统，兼具 FastAPI 工程化与前后端全栈交付能力。",
      resumePdfPath: withBasePath("/resumes/ai-python.pdf"),
      resumeDownloadName: "刘朔-AI应用与Python开发-2027届.pdf",
      coreSkills: [
        "Python / FastAPI / RESTful & WebSocket 实时事件流",
        "RAG 全链路（OCR建库、结构化分块、FAISS + 中文BM25 RRF融合、层级与图谱检索）",
        "受控 Agent 编排（标签协议循环、强制检索回退、证据页码约束、三层记忆隔离）",
        "Ollama 本地推理与云端多模型切换 / Claude Code & Cursor 高效工程流",
      ],
      highlightedAchievements: [
        "主导 ~1.5 万行教材问答 Agent 核心研发与 217 项测试，混合检索 MRR 由 0.375 提升至 0.596",
        "设计确定性证据校验构建概念图谱（剔除 727 条幻觉候选，保留 128 条可追溯关系）与 Parent CAS 版本原子回滚",
      ],
    },
    java_fullstack: {
      key: "java_fullstack",
      label: "Java 后端 / 全栈开发",
      targetRoles: "Java 后端开发工程师 · Web 全栈开发工程师",
      tagline:
        "扎实的 Spring Boot + MySQL + Redis + Vue 3 / Next.js 全栈工程基础，具备真实用户上线闭环与 JMeter 高并发调优实战经验。",
      resumePdfPath: withBasePath("/resumes/java-fullstack.pdf"),
      resumeDownloadName: "刘朔-Java后端与全栈开发-2027届.pdf",
      coreSkills: [
        "Java / Spring Boot / Spring Security + JWT / MyBatis-Plus",
        "MySQL 8.0 建模与连接池调优 / Redis 双端鉴权与滑动防刷限流",
        "Vue 3 + Element Plus / React + Next.js + TypeScript 前后端开发联调",
        "Docker Compose + Nginx 容器化部署 / JMeter 压测定位瓶颈",
      ],
      highlightedAchievements: [
        "独立开发 30+ 接口校级综合管理平台并上线服务 200+ 用户，完成全套软著申请材料",
        "通过 JMeter 6 类场景压测定位 80 并发连接池瓶颈，调优后读接口稳定支撑 7,000+ QPS",
      ],
    },
    qa_ops: {
      key: "qa_ops",
      label: "测试开发 / 运维 / 技术实施",
      targetRoles: "测试开发工程师 · 运维部署工程师 · 技术实施与交付顾问",
      tagline:
        "兼具全栈代码功底、JMeter 性能压测与自动化单测建设、Docker/Nginx 容器化部署运维及规范交付文档与现场组织协调能力。",
      resumePdfPath: withBasePath("/resumes/qa-ops-delivery.pdf"),
      resumeDownloadName: "刘朔-测试开发与运维实施-2027届.pdf",
      coreSkills: [
        "JMeter 6 类压测脚本设计与并发瓶颈定位 / Pytest & Vitest 自动化测试（217+ 用例实践）",
        "Linux / Docker / Docker Compose / Nginx 全量部署与 Ollama 本地模型私有化运维",
        "Parent CAS 零停机版本发布与回滚 / OpenAPI 接口联调验证",
        "操作说明书、软著交付文档与 SRS/ADR 工程规范编写 / 大型活动现场统筹协调",
      ],
      highlightedAchievements: [
        "构建 217 项聚焦自动化测试与可复算检索基准评测流水线，保障多版本迭代零回归",
        "完成 200+ 真实用户系统容器化上线、7,000+ QPS 压测调优闭环及全套操作手册沉淀",
      ],
    },
  } satisfies Record<RoleTrackKey, RoleTrackProfile>,
};
