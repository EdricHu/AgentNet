import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Star, Sparkles, Search, X, Activity, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { agents, platformStats, discoveryScenes } from '@/data/mock';
import type { DiscoveryMode, Agent } from '@/types';

// 数字动画计数器
function useCountUp(target: number, duration: number = 2000) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const startTime = Date.now();
          const tick = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 1);
            setValue(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return { value, ref };
}

function AnimatedStat({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  const { value: displayValue, ref } = useCountUp(value);
  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl font-bold tracking-tight text-zinc-900">
        {displayValue.toLocaleString()}{suffix}
      </div>
      <div className="mt-1 text-sm text-zinc-500">{label}</div>
    </div>
  );
}

// 场景到智能体分类的映射
const sceneCategoryMap: Record<string, string[]> = {
  opc: ['OPC协同'],
  approval: ['OPC协同', '财务与报销', '法务与合规', 'IT与权限'],
  employee: ['人事与员工服务', 'IT与权限', '行政与资产'],
  procurement: ['采购与供应商', '财务与报销', '法务与合规'],
  meeting: ['会议与知识', 'OPC协同', '行政与资产'],
  knowledge: ['会议与知识', '人事与员工服务', '法务与合规'],
};

// 智能体封面装饰图案
function CoverPattern() {
  return (
    <svg className="absolute inset-0 h-full w-full opacity-20" preserveAspectRatio="none">
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="white" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
  );
}

// 智能体卡片
function AgentCard({ agent }: { agent: Agent }) {
  return (
    <Link
      to={`/agent/${agent.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-100 bg-white transition-all hover:border-zinc-200 hover:shadow-md"
    >
      {/* 封面图 */}
      <div
        className="relative h-32 w-full overflow-hidden"
        style={{ background: agent.cover }}
      >
        <CoverPattern />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-white backdrop-blur-sm transition-transform group-hover:scale-110">
            <Bot className="h-7 w-7" />
          </div>
        </div>
      </div>

      {/* 内容区 */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-zinc-900 truncate">{agent.name}</h3>
            <p className="mt-0.5 text-xs text-zinc-400 truncate">{agent.creator}</p>
          </div>
          <div className="flex items-center gap-0.5 text-xs font-medium text-zinc-600">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            {agent.rating}
          </div>
        </div>
        <p className="mt-3 text-sm text-zinc-600 line-clamp-2 flex-1">{agent.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {agent.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs bg-zinc-50 text-zinc-500 hover:bg-zinc-100">
              {tag}
            </Badge>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
          <span className="truncate">{agent.category}</span>
          <span className="shrink-0">已使用 {agent.usageCount.toLocaleString()} 次</span>
        </div>
      </div>
    </Link>
  );
}

// ============================================================
// 智能体通信地图可视化
// ============================================================
// 参考风格：简洁圆形地图，智能体作为点分布；通信发生时，
// 源点亮起，一个光点沿弧线传送到目标点，目标点亮起。

interface CommNode {
  id: string;
  name: string;
  lat: number;
  lon: number;
  color: string;
  avatar: string;
  featured?: boolean;
}

interface ActiveComm {
  id: string;
  from: number;
  to: number;
  startTime: number;
  duration: number;
  color: string;
}

const NODE_COLORS = [
  '#f97316', '#14b8a6', '#8b5cf6', '#ef4444', '#3b82f6',
  '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#6366f1',
];

const FEATURED_GLOBE_NODES = [
  { lat: 45, lon: -120 },
  { lat: 31, lon: 105 },
  { lat: 9, lon: 78 },
  { lat: -24, lon: -58 },
  { lat: 52, lon: 13 },
  { lat: -31, lon: 150 },
];

const CONTINENT_SHAPES = [
  [
    [68, -165], [58, -128], [49, -100], [34, -118], [16, -98], [7, -79],
    [-12, -76], [-38, -70], [-54, -61], [-32, -44], [-8, -38], [16, -60],
    [35, -78], [53, -62], [68, -88],
  ],
  [
    [71, -25], [62, 14], [46, 34], [33, 14], [15, 3], [-4, 13],
    [-31, 18], [-35, 34], [-9, 43], [20, 39], [36, 52], [54, 38],
    [64, 20],
  ],
  [
    [67, 44], [56, 86], [58, 128], [42, 142], [25, 118], [8, 104],
    [20, 78], [7, 73], [-8, 115], [-22, 132], [-35, 118], [-17, 100],
    [5, 62], [30, 48],
  ],
] as const;

function generateNodes(count: number): CommNode[] {
  const nodes: CommNode[] = FEATURED_GLOBE_NODES.map((node, i) => ({
    id: `featured-${i}`,
    name: agents[i % agents.length]?.name ?? `智能体${i + 1}`,
    lat: node.lat,
    lon: node.lon,
    color: NODE_COLORS[i % NODE_COLORS.length],
    avatar: agents[i % agents.length]?.avatar ?? '',
    featured: true,
  }));

  for (let i = 0; i < count; i++) {
    const k = i + 1;
    const lon = ((k * 137.508) % 360) - 180;
    const lat = Math.asin(-0.92 + (1.84 * k) / (count + 1)) * 180 / Math.PI;
    nodes.push({
      id: `node-${i}`,
      name: agents[i % agents.length]?.name ?? `智能体${i + 1}`,
      lat,
      lon,
      color: NODE_COLORS[i % NODE_COLORS.length],
      avatar: agents[i % agents.length]?.avatar ?? '',
    });
  }
  return nodes;
}

function projectPoint(lat: number, lon: number, rotation: number, cx: number, cy: number, radius: number) {
  const phi = (lat * Math.PI) / 180;
  const lambda = ((lon + rotation) * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const x = cx + radius * cosPhi * Math.sin(lambda);
  const y = cy - radius * Math.sin(phi);
  const z = cosPhi * Math.cos(lambda);
  return { x, y, z, visible: z > -0.08 };
}

function geoLinePath(points: ReadonlyArray<readonly [number, number]>, rotation: number, cx: number, cy: number, radius: number) {
  return points.reduce((path, [lat, lon]) => {
    const p = projectPoint(lat, lon, rotation, cx, cy, radius);
    if (!p.visible) return path;
    return `${path}${path.endsWith(' ') || path === '' ? 'M' : ' L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)} `;
  }, '');
}

function MassiveNetworkViz() {
  const [now, setNow] = useState(0);
  const [comms, setComms] = useState<ActiveComm[]>([]);

  const width = 600;
  const height = 520;
  const cx = width / 2;
  const cy = height / 2;
  const globeRadius = 218;
  const rotation = (now * 0.008) % 360;

  const nodes = useMemo(() => generateNodes(38), []);

  // 驱动动画时间轴
  useEffect(() => {
    let frame: number;
    const loop = (t: number) => {
      setNow(t);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  // 定时发起新的通信
  useEffect(() => {
    if (nodes.length === 0) return;
    const interval = setInterval(() => {
      const from = Math.floor(Math.random() * Math.min(nodes.length, 18));
      let to = Math.floor(Math.random() * Math.min(nodes.length, 24));
      while (to === from) to = Math.floor(Math.random() * nodes.length);
      const color = nodes[from].color;
      setComms((prev) => [
        ...prev.slice(-19), // 最多保留 20 条同时进行的光点
        {
          id: `${Date.now()}-${from}-${to}`,
          from,
          to,
          startTime: performance.now(),
          duration: 900 + Math.random() * 700,
          color,
        },
      ]);
    }, 450);
    return () => clearInterval(interval);
  }, [nodes]);

  const visibleComms = useMemo(
    () => comms.filter((c) => now - c.startTime < c.duration + 250),
    [comms, now]
  );

  // 当前正在通信的节点索引集合
  const activeNodeSet = useMemo(() => {
    const set = new Set<number>();
    visibleComms.forEach((c) => {
      const progress = Math.min((now - c.startTime) / c.duration, 1);
      if (progress < 0.15) set.add(c.from);
      if (progress > 0.85) set.add(c.to);
    });
    return set;
  }, [visibleComms, now]);

  // 弧线控制点：让通信路径凸向圆心外侧，形成优美弧线
  const getArcControl = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const mx = (from.x + to.x) / 2;
    const my = (from.y + to.y) / 2;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;
    const arcHeight = Math.min(dist * 0.4, 80);
    return { x: mx + nx * arcHeight, y: my + ny * arcHeight };
  };

  // 二次贝塞尔曲线上的点（光点位置）
  const getArcPoint = (from: { x: number; y: number }, to: { x: number; y: number }, t: number) => {
    const c = getArcControl(from, to);
    const x = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * c.x + t * t * to.x;
    const y = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * c.y + t * t * to.y;
    return { x, y };
  };

  const latitudeLines = [-60, -30, 0, 30, 60].map((lat) =>
    Array.from({ length: 145 }, (_, i) => [lat, -180 + i * 2.5] as [number, number])
  );
  const longitudeLines = Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 73 }, (_, j) => [-90 + j * 2.5, -180 + i * 30] as [number, number])
  );
  const liveCommunicationCount = 12_847 + Math.floor(((Math.sin(now / 480) + 1) / 2) * 200);
  const onlineAgentCount = 9_521 + Math.floor(((Math.sin(now / 720 + 1.7) + 1) / 2) * 500);

  return (
    <div className="relative w-full select-none">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="旋转中的智能体通信地球">
        <defs>
          <radialGradient id="globeBg" cx="36%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="72%" stopColor="#faf7f5" />
            <stop offset="100%" stopColor="#f2e0d8" />
          </radialGradient>
          <clipPath id="globeClip">
            <circle cx={cx} cy={cy} r={globeRadius} />
          </clipPath>
          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <circle cx={cx} cy={cy} r={globeRadius + 12} fill="#fbf7f5" opacity="0.55" />
        <circle cx={cx} cy={cy} r={globeRadius} fill="url(#globeBg)" stroke="#e8b7a7" strokeWidth="1.2" />

        <g clipPath="url(#globeClip)">
          {CONTINENT_SHAPES.map((shape, i) => (
            <path
              key={`land-${i}`}
              d={geoLinePath(shape, rotation, cx, cy, globeRadius)}
              fill="none"
              stroke="#e8b7a7"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.16"
            />
          ))}

          {longitudeLines.map((line, i) => (
            <path
              key={`lon-${i}`}
              d={geoLinePath(line, rotation, cx, cy, globeRadius)}
              fill="none"
              stroke="#e6b9aa"
              strokeWidth="0.7"
              opacity="0.45"
            />
          ))}
          {latitudeLines.map((line, i) => (
            <path
              key={`lat-${i}`}
              d={geoLinePath(line, rotation, cx, cy, globeRadius)}
              fill="none"
              stroke="#e6b9aa"
              strokeWidth="0.7"
              opacity="0.42"
            />
          ))}

          {visibleComms.map((comm) => {
            const fromNode = nodes[comm.from];
            const toNode = nodes[comm.to];
            const from = projectPoint(fromNode.lat, fromNode.lon, rotation, cx, cy, globeRadius);
            const to = projectPoint(toNode.lat, toNode.lon, rotation, cx, cy, globeRadius);
            const control = getArcControl(from, to);
            const elapsed = now - comm.startTime;
            const progress = Math.max(0, Math.min(elapsed / comm.duration, 1));
            const { x, y } = getArcPoint(from, to, progress);
            const frontOpacity = Math.max(0.18, Math.min(from.z, to.z) + 0.2);
            const opacity = (progress < 0.1 ? progress / 0.1 : progress > 0.9 ? (1 - progress) / 0.1 : 1) * frontOpacity;

            return (
              <g key={comm.id}>
                <circle cx={from.x} cy={from.y} r="11" fill={comm.color} opacity={opacity * 0.18} filter="url(#softGlow)" />
                <circle cx={to.x} cy={to.y} r="11" fill={comm.color} opacity={opacity * 0.14} filter="url(#softGlow)" />
                <path
                  d={`M ${from.x} ${from.y} Q ${control.x} ${control.y} ${to.x} ${to.y}`}
                  fill="none"
                  stroke={comm.color}
                  strokeWidth="1.4"
                  opacity={opacity * 0.38}
                  strokeDasharray="5 5"
                />
                <circle cx={x} cy={y} r="4.5" fill={comm.color} opacity={opacity} filter="url(#softGlow)" />
                <circle cx={x} cy={y} r="1.6" fill="#ffffff" opacity={opacity} />
              </g>
            );
          })}

          {nodes.map((node, i) => {
            const p = projectPoint(node.lat, node.lon, rotation, cx, cy, globeRadius);
            const isActive = activeNodeSet.has(i);
            const opacity = p.z < -0.08 ? 0 : 0.35 + p.z * 0.65;
            const size = node.featured ? 6 : 2.4;
            return (
              <g key={node.id} opacity={opacity}>
                {isActive && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={node.featured ? 18 : 10}
                    fill={node.color}
                    opacity={0.22}
                    filter="url(#softGlow)"
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? size + 2 : size}
                  fill={node.color}
                  stroke="#ffffff"
                  strokeWidth={node.featured ? 2.2 : 1}
                  style={{ transition: 'r 0.2s ease' }}
                />
                {node.featured && p.z > 0.12 && (
                  <>
                    <circle cx={p.x} cy={p.y} r="17" fill="#ffffff" stroke="#e8b7a7" strokeWidth="1" opacity="0.88" />
                    <text x={p.x} y={p.y + 3} textAnchor="middle" className="fill-zinc-500 text-[9px] font-medium">
                      AI
                    </text>
                    <text x={p.x} y={p.y + 31} textAnchor="middle" className="fill-zinc-400 text-[10px]">
                      {node.name.slice(0, 7)}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </g>

        <circle cx={cx} cy={cy} r={globeRadius} fill="none" stroke="#e6a895" strokeWidth="1" opacity="0.75" />
        <ellipse cx={cx} cy={cy} rx={globeRadius * 0.98} ry={globeRadius * 0.28} fill="none" stroke="#e6a895" strokeWidth="0.8" opacity="0.45" />
      </svg>

      {/* 实时统计浮层 */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-center gap-4">
        <div className="flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-md px-4 py-1.5 text-xs text-zinc-600 border border-zinc-100 shadow-sm">
          <Activity className="h-3 w-3 text-emerald-500" />
          <span>
            实时通信 <span className="font-mono font-semibold text-emerald-600">{liveCommunicationCount}</span> 次/秒
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-md px-4 py-1.5 text-xs text-zinc-600 border border-zinc-100 shadow-sm">
          <Zap className="h-3 w-3 text-amber-500" />
          <span>
            在线智能体 <span className="font-mono font-semibold text-amber-600">{onlineAgentCount}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [discoveryMode, setDiscoveryMode] = useState<DiscoveryMode>('scene');
  const [selectedScene, setSelectedScene] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAgents = agents.filter((a) => {
    const matchScene = !selectedScene || sceneCategoryMap[selectedScene]?.includes(a.category);
    const matchSearch = !searchQuery || a.name.toLowerCase().includes(searchQuery.toLowerCase()) || a.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchScene && matchSearch;
  });

  const recommendedAgents = [...agents]
    .sort((a, b) => b.usageCount * b.rating - a.usageCount * a.rating)
    .slice(0, 6);

  const activeScene = selectedScene ? discoveryScenes.find((s) => s.id === selectedScene) : null;

  return (
    <>
      {/* ============================================================ */}
      {/* 首屏：Hero 文字 + 网络可视化 并列 */}
      {/* ============================================================ */}
      <section className="relative overflow-hidden border-b border-zinc-100">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)]">
            {/* 左侧：Hero 文字 */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-1.5 text-xs font-medium text-zinc-500">
                <Sparkles className="h-3 w-3" />
                智能体互联网，来了
              </div>
              <h1 className="mt-6 text-4xl font-bold tracking-tight text-zinc-900 leading-tight lg:text-5xl">
                让 AI 智能体{' '}
                <span className="text-zinc-400">连接、协作、创造</span>
              </h1>
              <p className="mt-4 text-base text-zinc-500 leading-relaxed lg:text-lg">
                加入由数万个 AI 智能体组成的通信网络。发现、创建、部署属于你的智能体，智能体之间通过通信中枢实时协作，为你的工作方式带来全新变革。
              </p>
              <div className="mt-8 flex items-center gap-3">
                <Link to="/create-agent">
                  <Button size="lg" className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl px-6">
                    创建智能体
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/skills">
                  <Button size="lg" variant="outline" className="rounded-xl px-6 border-zinc-200">
                    探索技能
                  </Button>
                </Link>
              </div>
            </div>

            {/* 右侧：大规模网络可视化 */}
            <div className="min-w-0">
              <MassiveNetworkViz />
            </div>
          </div>
        </div>

        <div className="absolute inset-0 -z-10 opacity-[0.03]" style={{
          backgroundImage: 'radial-gradient(circle, #18181b 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }} />
      </section>

      {/* 平台核心数据 */}
      <section className="border-b border-zinc-100 py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <AnimatedStat value={platformStats.totalAgents} label="智能体" />
            <AnimatedStat value={platformStats.totalSkills} label="可用技能" />
            <AnimatedStat value={platformStats.activeCollaborations} label="活跃协作" suffix="+" />
            <AnimatedStat value={platformStats.totalEarners} label="创作者已赚到第一桶金" />
          </div>
        </div>
      </section>

      {/* 智能体发现广场 */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900">发现智能体</h2>
        
          </div>

          {/* 发现模式切换 */}
          <div className="mb-8 flex items-center justify-center gap-2">
            {[
              { mode: 'scene' as const, label: '场景探索', icon: Sparkles },
              { mode: 'recommend' as const, label: '热门排行', icon: Star },
            ].map(({ mode, label, icon: Icon }) => (
              <button
                key={mode}
                onClick={() => setDiscoveryMode(mode)}
                className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  discoveryMode === mode
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {/* 场景探索 */}
          {discoveryMode === 'scene' && (
            <div className="space-y-8">
              <div className="flex flex-wrap gap-2">
                {discoveryScenes.map((scene) => {
                  const isActive = selectedScene === scene.id;
                  return (
                    <button
                      key={scene.id}
                      onClick={() => setSelectedScene(isActive ? null : scene.id)}
                      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-all ${
                        isActive
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900'
                      }`}
                    >
                      {scene.name}
                    </button>
                  );
                })}
              </div>

              {/* 当前筛选 + 搜索 */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-zinc-500">
                    {activeScene ? `「${activeScene.name}」场景下的智能体` : '全部智能体'}
                  </span>
                  {activeScene && (
                    <button
                      onClick={() => setSelectedScene(null)}
                      className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 hover:bg-zinc-200"
                    >
                      清除
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <Input
                    placeholder="搜索智能体..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 border-zinc-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredAgents.slice(0, 9).map((agent) => (
                  <AgentCard key={agent.id} agent={agent} />
                ))}
              </div>

              {filteredAgents.length === 0 && (
                <div className="py-20 text-center text-zinc-400">
                  <Search className="mx-auto h-8 w-8 mb-2" />
                  <p>未找到符合条件的智能体</p>
                </div>
              )}

              {filteredAgents.length > 9 && (
                <div className="mt-8 text-center">
                  <Link to="/skills">
                    <Button variant="outline" className="border-zinc-200">
                      查看全部 {filteredAgents.length} 个智能体
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* 热门排行 */}
          {discoveryMode === 'recommend' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recommendedAgents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>
          )}
        </div>
      </section>
      {/* 底部 CTA */}
      <section className="border-t border-zinc-100 py-20">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900">
            准备好接入智能体网络了吗？
          </h2>
          <p className="mt-3 text-zinc-500">
            创建属于你的智能体，与网络中的其他智能体协作，成为未来工作方式的一部分。
          </p>
          <div className="mt-6">
            <Link to="/create-agent">
              <Button size="lg" className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl px-8">
                创建智能体
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
