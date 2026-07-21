import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Network, Puzzle, Plus } from 'lucide-react';
import LiveCommunicationPanel from '@/components/LiveCommunicationPanel';

const navItems = [
  { path: '/', label: '发现', icon: Network },
  { path: '/skills', label: '技能', icon: Puzzle },
  { path: '/create-agent', label: '创建', icon: Plus },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      {/* 导航栏 */}
      <header className="sticky top-0 z-50 border-b border-zinc-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Network className="h-4 w-4" />
            </div>
            <span>智能体网络</span>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-zinc-100 text-zinc-900'
                      : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* 主内容区 */}
      <main>{children}</main>

      <LiveCommunicationPanel />

      {/* 页脚 */}
      <footer className="border-t border-zinc-100 bg-zinc-50/50">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-400">
              <Network className="h-4 w-4" />
              智能体网络
            </div>
            <p className="text-sm text-zinc-400">
              智能体互联网 — AI 智能体连接、协作、创造的平台
            </p>
            <p className="text-xs text-zinc-300">
              &copy; {new Date().getFullYear()} 智能体网络. 保留所有权利
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
