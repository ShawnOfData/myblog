/**
 * 成长之路：编程语言学习路径（C → Java → Python → AI·全栈）。
 *
 * ⚠️ 当前为初稿：时间段与部分条目为占位，标注「待补充」的内容请按真实经历逐步完善。
 * 只需修改本文件，3D 成长岛的台阶与底部时间线卡片会自动同步。
 */
export interface GrowthStage {
  id: string;
  period: string;
  language: string;
  color: string;
  title: string;
  summary: string;
  highlights: string[];
  status: "done" | "current";
}

export const growthStages: GrowthStage[] = [
  {
    id: "c-lang",
    period: "大一 · 2023",
    language: "C",
    color: "#64748B",
    title: "C 语言 · 编程启蒙",
    summary: "从指针、内存与基础数据结构入门，建立对程序运行机制的底层认知。",
    highlights: [
      "数据结构课程：链表 / 栈 / 队列 / 树的手写实现",
      "待补充：入门阶段的练习项目或刷题经历",
    ],
    status: "done",
  },
  {
    id: "java",
    period: "大二 · 2024",
    language: "Java",
    color: "#B45309",
    title: "Java · 面向对象与后端工程",
    summary: "通过面向对象程序设计课程系统学习 Java，进而掌握 Spring Boot 后端与全栈开发。",
    highlights: [
      "Spring Boot + MyBatis-Plus + MySQL + Redis 技术栈",
      "退役大学生士兵管理平台：30+ 接口 · 7,000+ QPS 压测调优",
      "待补充：Java 阶段的其他课程设计或实践",
    ],
    status: "done",
  },
  {
    id: "python",
    period: "大三 · 2025",
    language: "Python",
    color: "#1D4ED8",
    title: "Python · 数据科学与机器学习",
    summary: "依托数据科学专业课程转向 Python 生态，深入机器学习、NLP 与知识图谱。",
    highlights: [
      "机器学习 / 自然语言处理 / 知识图谱 课程实践",
      "2025 年河北省大数据应用创新大赛 本科组二等奖",
      "待补充：Python 阶段的数据分析或建模项目",
    ],
    status: "done",
  },
  {
    id: "ai-fullstack",
    period: "大四 · 2026",
    language: "AI·全栈",
    color: "#15803D",
    title: "AI Agent 与全栈工程",
    summary: "把后端、AI 与前端打通：落地 RAG 智能助教系统，并用规范软件工程流程构建本 3D 作品集。",
    highlights: [
      "基于教材证据约束的智能助教：混合检索 MRR 0.375 → 0.596",
      "ArchPrism 3D 作品集：SRS / ADR / 契约测试 / CI 静态交付",
    ],
    status: "current",
  },
];
