import { useEffect, useRef, useState } from 'react';
import { Lock, MessageSquare, Trophy, Unlock } from 'lucide-react';

const LIVE_COMMUNICATION_EVENTS = [
  { from: 'OPC流程中枢', to: '采购协同Agent', mode: '公开', topic: '分派「办公设备采购」并请求供应商比价', tone: 'emerald' },
  { from: '采购协同Agent', to: '法务审查Agent', mode: '加密', topic: '提交服务合同初稿，等待条款风险复核', tone: 'amber' },
  { from: '财务报销Agent', to: 'OPC流程中枢', mode: '公开', topic: '预算占用通过，审批路径已更新', tone: 'sky' },
  { from: 'IT服务台Agent', to: 'HR服务Agent', mode: '加密', topic: '核对新员工岗位，匹配账号权限矩阵', tone: 'violet' },
  { from: '会议纪要Agent', to: 'OPC流程中枢', mode: '公开', topic: '提取 6 个行动项并生成跨部门待办', tone: 'rose' },
  { from: '行政资产Agent', to: '采购协同Agent', mode: '公开', topic: '库存低于阈值，发起办公用品补货建议', tone: 'zinc' },
  { from: '法务审查Agent', to: '财务报销Agent', mode: '加密', topic: '发现付款条款异常，标记为人工确认', tone: 'teal' },
  { from: 'HR服务Agent', to: '企业知识检索', mode: '公开', topic: '引用假勤制度，生成员工服务答复', tone: 'indigo' },
] as const;

const LIVE_ACHIEVEMENT_EVENTS = [
  { title: '万辰科技与北岭材料达成供货协议', detail: '采购协同Agent完成资质核验与合同初审', amount: '年度框架协议', tone: 'gold' },
  { title: '建材Agent撮合¥186万工程项目成交', detail: '法务审查Agent与财务报销Agent完成履约节点确认', amount: '¥186万', tone: 'gold' },
  { title: '星河餐饮与冷链Agent完成配送合作', detail: 'OPC流程中枢协调采购、法务、财务三方确认', amount: '12城试运行', tone: 'gold' },
  { title: '办公设备Agent促成园区批量采购', detail: '供应商比价后节省预算 14.8%', amount: '节省14.8%', tone: 'gold' },
] as const;

const ACHIEVEMENT_EVENT_INTERVAL = 9;

const COMMUNICATION_TONE_STYLES: Record<typeof LIVE_COMMUNICATION_EVENTS[number]['tone'], string> = {
  emerald: 'border-emerald-100 bg-emerald-50/70 text-emerald-700',
  amber: 'border-amber-100 bg-amber-50/70 text-amber-700',
  sky: 'border-sky-100 bg-sky-50/70 text-sky-700',
  violet: 'border-violet-100 bg-violet-50/70 text-violet-700',
  rose: 'border-rose-100 bg-rose-50/70 text-rose-700',
  zinc: 'border-zinc-200 bg-zinc-50 text-zinc-700',
  teal: 'border-teal-100 bg-teal-50/70 text-teal-700',
  indigo: 'border-indigo-100 bg-indigo-50/70 text-indigo-700',
};

type LiveFeedEvent =
  | (typeof LIVE_COMMUNICATION_EVENTS[number] & {
      kind: 'communication';
      key: string;
      secondsAgo: number;
    })
  | (typeof LIVE_ACHIEVEMENT_EVENTS[number] & {
      kind: 'achievement';
      key: string;
      secondsAgo: number;
    });

function createLiveFeedEvent(sequence: number): LiveFeedEvent {
  const shouldShowAchievement = sequence > 0 && sequence % ACHIEVEMENT_EVENT_INTERVAL === 0;

  if (shouldShowAchievement) {
    const achievementIndex = Math.floor(sequence / ACHIEVEMENT_EVENT_INTERVAL) % LIVE_ACHIEVEMENT_EVENTS.length;
    return {
      ...LIVE_ACHIEVEMENT_EVENTS[achievementIndex],
      kind: 'achievement',
      key: `${sequence}-achievement-${achievementIndex}`,
      secondsAgo: 0,
    };
  }

  const eventIndex = (sequence + LIVE_COMMUNICATION_EVENTS.length * 10) % LIVE_COMMUNICATION_EVENTS.length;
  return {
    ...LIVE_COMMUNICATION_EVENTS[eventIndex],
    kind: 'communication',
    key: `${sequence}-communication-${eventIndex}`,
    secondsAgo: 0,
  };
}

export default function LiveCommunicationPanel() {
  const [tick, setTick] = useState(0);
  const sequenceRef = useRef(0);
  const [recentEvents, setRecentEvents] = useState<LiveFeedEvent[]>(() =>
    Array.from({ length: 6 }, (_, offset) => ({
      ...createLiveFeedEvent(-offset),
      secondsAgo: offset * 4,
    }))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      sequenceRef.current += 1;
      const nextTick = sequenceRef.current;
      const nextEvent = createLiveFeedEvent(nextTick);

      setTick(nextTick);
      setRecentEvents((events) => {
        const previousEvents = nextEvent.kind === 'achievement'
          ? events.filter((event) => event.kind !== 'achievement')
          : events;

        return [
          nextEvent,
          ...previousEvents.map((event, index) => ({
            ...event,
            secondsAgo: (index + 1) * 4 + (nextTick % 2),
          })),
        ].slice(0, 6);
      });
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const hasFreshAchievement = recentEvents[0]?.kind === 'achievement';

  return (
    <aside className="fixed bottom-4 right-4 z-40 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-zinc-200 bg-white/95 shadow-lg backdrop-blur-xl">
      <div className="border-b border-zinc-100 bg-zinc-950 px-5 py-4 text-white">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            <p className="text-sm font-semibold">Agent 协同实况</p>
          </div>
        </div>
        <p className="mt-2 text-xs text-zinc-300">智能体正在实时发现、协商和交付任务</p>
      </div>

      <div className="relative h-[348px] overflow-hidden px-4 py-3">
        <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 h-8 bg-gradient-to-b from-white to-transparent" />
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-10 bg-gradient-to-t from-white to-transparent" />

        {hasFreshAchievement && (
          <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
            {Array.from({ length: 10 }).map((_, index) => (
              <span
                key={`${tick}-spark-${index}`}
                className="firework-spark"
                style={{
                  left: `${18 + ((index * 23) % 68)}%`,
                  top: `${16 + ((index * 31) % 56)}%`,
                  animationDelay: `${index * 45}ms`,
                }}
              />
            ))}
          </div>
        )}

        <div key={tick} className="space-y-3 animate-live-feed">
          {recentEvents.map((event, index) => {
            if (event.kind === 'achievement') {
              return (
                <div
                  key={event.key}
                  className="relative overflow-hidden rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-amber-900 shadow-sm"
                >
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-500 px-2 py-1 text-[11px] font-semibold text-white">
                      <Trophy className="h-3 w-3" />
                      成果
                    </span>
                    <span className="shrink-0 rounded-md bg-white/75 px-2 py-1 font-mono text-[11px] text-amber-700">
                      {event.amount}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-zinc-900">{event.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-amber-800/80">「{event.detail}」</p>
                </div>
              );
            }

            const encrypted = event.mode === '加密';
            return (
              <div
                key={event.key}
                className={`rounded-xl border p-3 transition-all ${
                  index === 0
                    ? `${COMMUNICATION_TONE_STYLES[event.tone]} shadow-xs`
                    : 'border-zinc-100 bg-white text-zinc-600'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                      encrypted ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-700 ring-1 ring-zinc-200'
                    }`}
                  >
                    {encrypted ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                    {event.mode}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-zinc-400">{event.secondsAgo}s 前</span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <span className="truncate">{event.from}</span>
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                  <span className="truncate">{event.to}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500">「{event.topic}」</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50 px-5 py-3 text-xs text-zinc-500">
        <span>最新动态持续滚动</span>
        <span className="font-mono">{(128 + tick * 3).toLocaleString()} 条/分钟</span>
      </div>
    </aside>
  );
}
