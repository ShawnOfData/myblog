import React from "react";
import Link from "next/link";
import {
  Award,
  Briefcase,
  Compass,
  FileText,
  GraduationCap,
  MapPin,
  Users,
} from "lucide-react";
import { candidateProfile } from "@/data/profile";
import { growthStages } from "@/data/growth";
import { SpotlightCard } from "@/components/SpotlightCard";

const coreCourses = [
  "数据结构",
  "Python编程",
  "面向对象程序设计（Java）",
  "数据库原理",
  "分布式计算系统",
  "机器学习",
  "自然语言处理",
  "知识图谱",
  "人工智能",
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1100px] space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero Profile Card */}
      <section className="rounded-3xl border border-[#D9D0BB] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <img
            src={candidateProfile.photoPath}
            alt={`${candidateProfile.name}证件照`}
            className="h-28 w-24 shrink-0 rounded-2xl border border-[#D9D0BB] object-cover shadow-xs"
          />
          <div className="flex-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D9D0BB] bg-[#F3F1E9] px-3 py-0.5 text-[11px] font-bold text-[#263C32]">
              <GraduationCap className="h-3.5 w-3.5" />
              {candidateProfile.cohort}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#202622] sm:text-3xl">
              {candidateProfile.name}（Shawn）· 全栈开发工程师
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">
              {candidateProfile.school} · {candidateProfile.major}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-stone-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#263C32]" />
                目标城市：{candidateProfile.targetCities.join(" / ")}
              </span>
              <span>｜</span>
              <span>目标方向：全栈开发 · AI Agent / Python · Java 后端 · 测试运维实施</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/resume"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#263C32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1a2b23]"
              >
                <FileText className="h-3.5 w-3.5" />
                查看单页简历中心
              </Link>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9D0BB] bg-[#F3F1E9] px-4 py-2 text-xs font-semibold text-[#202622] transition hover:bg-white"
              >
                <Compass className="h-3.5 w-3.5" />
                探索真实工程项目
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9D0BB] bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:bg-[#F3F1E9]"
              >
                联系与求职意向 →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Education & Core Courses + Awards */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SpotlightCard className="p-6 lg:col-span-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#263C32]">
            <GraduationCap className="h-4 w-4" />
            教育背景与核心课程（2023.09 – 2027.06）
          </div>
          <div className="mt-3 text-base font-bold text-[#202622]">
            {candidateProfile.school} · 数据科学与大数据技术（本科）
          </div>
          <p className="mt-1 text-xs text-stone-600">
            学业排名：专业前 10%，具备扎实的算法数据结构、Java/Python 编程与机器学习工程基础。
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {coreCourses.map((course) => (
              <span
                key={course}
                className="rounded-lg border border-[#D9D0BB]/80 bg-[#F3F1E9] px-2.5 py-1 text-xs font-medium text-[#202622]"
              >
                {course}
              </span>
            ))}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-6 lg:col-span-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#A77D53]">
            <Award className="h-4 w-4" />
            竞赛奖项与知识产权
          </div>
          <ul className="mt-3 space-y-2.5 text-xs text-stone-700 sm:text-[13px]">
            {candidateProfile.awards.map((award) => (
              <li key={award} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#263C32]" />
                <span className="leading-relaxed">{award}</span>
              </li>
            ))}
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8C9B88]" />
              <span className="leading-relaxed">普通话水平测试二级甲等</span>
            </li>
          </ul>
        </SpotlightCard>
      </section>

      {/* Campus Organization Experience */}
      <section className="rounded-2xl border border-[#D9D0BB] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#263C32]">
            <Users className="h-4 w-4" />
            校园组织与项目统筹经历
          </div>
          <span className="font-mono text-xs text-stone-400">2023.09 – 2025.06</span>
        </div>
        <h2 className="mt-2 text-base font-bold text-[#202622]">
          河北地质大学学生会文体部 ｜ 成员 → 部长
        </h2>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
          <li className="flex items-start gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A77D53]" />
            <span>
              参与全校“青年杯”赛事组织，大一负责技术台计时计分与现场协助；任部长期间主导青年杯篮球赛全流程策划，独立完成策划案撰写、赛程排期、多方人员协调与现场执行。
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A77D53]" />
            <span>
              统筹部门成员分工协作，快速响应并协调解决赛事现场突发状况，保障大型活动零失误顺利推进。
            </span>
          </li>
        </ul>
      </section>

      {/* Growth Path Timeline */}
      <section className="rounded-2xl border border-[#D9D0BB] bg-white p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#263C32]">
            <Briefcase className="h-4 w-4" />
            技术成长轨迹（C → Java → Python → AI·全栈）
          </div>
          <Link href="/skills" className="text-xs font-semibold text-[#263C32] hover:underline">
            查看完整技能矩阵 →
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {growthStages.map((stage, idx) => (
            <div
              key={stage.id}
              className="rounded-xl border border-[#ECE8DF] bg-[#FAF9F5] p-4"
            >
              <div className="flex items-center justify-between text-xs">
                <span
                  className="rounded-full px-2.5 py-0.5 font-mono font-bold text-white"
                  style={{ backgroundColor: stage.color }}
                >
                  0{idx + 1} · {stage.language}
                </span>
                <span className="font-mono text-stone-400">{stage.period}</span>
              </div>
              <h3 className="mt-2 text-sm font-bold text-[#202622]">
                {stage.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                {stage.summary}
              </p>
              <ul className="mt-2.5 space-y-1 text-xs text-stone-600">
                {stage.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-1.5">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: h.startsWith("待补充")
                          ? "#D6D3D1"
                          : stage.color,
                      }}
                    />
                    <span className={h.startsWith("待补充") ? "italic text-stone-400" : ""}>
                      {h}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
