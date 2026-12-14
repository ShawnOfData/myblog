/**
 * 个人平台跳转链接。
 * 后续如需新增（如 CSDN / 掘金 / 知乎 / B站），在此数组追加一项即可，
 * icon 取值见 SocialRail 组件中的 ICON_MAP。
 */
export interface SocialLink {
  id: string;
  label: string;
  href: string;
  icon: "github" | "repo" | "mail" | "blog";
}

export const socialLinks: SocialLink[] = [
  {
    id: "github",
    label: "GitHub · ShawnOfData",
    href: "https://github.com/ShawnOfData",
    icon: "github",
  },
  {
    id: "repo",
    label: "本站源码 · myblog",
    href: "https://github.com/ShawnOfData/myblog",
    icon: "repo",
  },
  {
    id: "mail",
    label: "邮箱 · 2742174166@qq.com",
    href: "mailto:2742174166@qq.com",
    icon: "mail",
  },
];
