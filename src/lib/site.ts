export interface UnitRecord {
  code: string;
  unitId: string;
  codeNumber: string;
  typeName: string;
  name: string;
  subtitle: string;
  phraseSegment: string;
  summary: string;
  specs: readonly string[];
  current?: boolean;
}

export const SITE = {
  title: "RaeN 0L",
  unit: "UNIT 0L",
  tagline: "Everything that works is designed to be rebuilt.",
  motto: "Built to last. Rebuilt anyway.",
  description:
    "RaeN 0L（Unit 0L）—— Ryan Valor（ry2d / Unit 2D）的个人博客：隶属 1S 0L 2C 2D 编队，记录系统工程、中文网页排版、工具链演进，以及重构背后的理由。",
  url: "https://www.raenzo.com/",
  author: "Ryan Valor",
  authorHandle: "ry2d",
  authorUnit: "UNIT 2D",
  formation: "1S 0L 2C 2D",
  formationPhrase: "One soul to see today",
  formationZh: "一缕灵魂，见证今日",
  lang: "zh-CN",
  timeZone: "Asia/Shanghai",
  postsPerPage: 10,
} as const;

export const UNIT_FORMATION: readonly UnitRecord[] = [
  {
    code: "1S",
    unitId: "UNIT 1S",
    codeNumber: "Code 1",
    typeName: "Swarm",
    name: "Agent Swarm",
    subtitle: "agent-swarm · 集群多角色 AI 编队",
    phraseSegment: "One (S)",
    summary:
      "24/7 运行在 Unit 2C 集群中的多角色 AI Agent 军团，由 1 个 Lead 协调者与 10 个常驻 Worker 角色池构成，共享记忆、存储与工程规范。",
    specs: ["1 Lead + 10 Workers", "pi · magpie", "Postgres · TrueNAS iSCSI"],
  },
  {
    code: "0L",
    unitId: "UNIT 0L",
    codeNumber: "Code 0",
    typeName: "Log",
    name: "RaeN 0L",
    subtitle: "www.raenzo.com · 个人技术日志",
    phraseSegment: "soul",
    summary:
      "当前所在的个人博客与工程日志站点，以 Astro 7、Catppuccin 双主题、赫蹏中文排版与 Pele 构建期图表记录系统折腾与重构 rationale。",
    specs: ["Astro 7 · Sätteri", "Latte / Mocha", "Heti · Pele · Pagefind"],
    current: true,
  },
  {
    code: "2C",
    unitId: "UNIT 2C",
    codeNumber: "Code 2",
    typeName: "Cluster",
    name: "Cluster",
    subtitle: "home-ops · Homelab Kubernetes 底座",
    phraseSegment: "to see",
    summary:
      "承载自建服务与 Unit 1S 的基础设施集群：Proxmox VE 托管三节点 Talos Linux，以 Flux GitOps 驱动网络、存储与全链路可观测性。",
    specs: [
      "Talos Linux × 3",
      "Cilium · Envoy Gateway",
      "Flux GitOps · VictoriaMetrics",
    ],
  },
  {
    code: "2D",
    unitId: "UNIT 2D",
    codeNumber: "Code 2",
    typeName: "Director / Dev",
    name: "Ryan Valor",
    subtitle: "ry2d · 编队主体与作者",
    phraseSegment: "today",
    summary:
      "本人主体代号与全平台极简 Handle ry2d（取自 Ryan + 2D），在编队连读中收束于 today，同时暗藏一点轻度二次元的 2D 彩蛋。",
    specs: ["Handle: ry2d", "Monogram: RV", "Director / Dev"],
  },
] as const;
