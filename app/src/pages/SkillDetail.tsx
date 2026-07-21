import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Puzzle, Star, Heart, Bot, Check, Zap, BookOpen, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { skills, agents } from '@/data/mock';
import { toast } from 'sonner';

export default function SkillDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const skill = skills.find((s) => s.id === id);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showAttachDialog, setShowAttachDialog] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState('');

  if (!skill) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-zinc-900">技能未找到</h2>
        <Link to="/skills" className="mt-6 inline-block">
          <Button variant="outline" className="border-zinc-200">
            <ArrowLeft className="mr-2 h-4 w-4" /> 返回技能市场
          </Button>
        </Link>
      </div>
    );
  }

  const compatibleAgentList = agents.filter((a) => skill.compatibleAgents.includes(a.id));

  const handleAttach = () => {
    if (selectedAgent) {
      const agent = agents.find((a) => a.id === selectedAgent);
      toast.success(`技能已成功装配到 ${agent?.name || '智能体'}！`);
      setShowAttachDialog(false);
      setSelectedAgent('');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      {/* 返回 */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        返回技能市场
      </button>

      {/* 头部 */}
      <div className="flex items-start gap-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500">
          <Puzzle className="h-10 w-10" />
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{skill.name}</h1>
              <p className="mt-1 text-zinc-500">维护团队：{skill.developer} &middot; {skill.category}</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsFavorited(!isFavorited);
                  toast(isFavorited ? '已取消收藏' : '已加入收藏');
                }}
                className={`border-zinc-200 rounded-xl ${isFavorited ? 'text-red-500 border-red-200' : ''}`}
              >
                <Heart className={`mr-2 h-4 w-4 ${isFavorited ? 'fill-red-400 text-red-400' : ''}`} />
                {isFavorited ? '已收藏' : '收藏'}
              </Button>
              <Button
                onClick={() => setShowAttachDialog(true)}
                className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl"
              >
                <Zap className="mr-2 h-4 w-4" />
                装配到智能体
              </Button>
            </div>
          </div>

          {/* 统计信息 */}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-zinc-500">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-zinc-700">{skill.rating}</span>
              （{skill.reviewCount} 条评价）
            </span>
            <span className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              {skill.favoriteCount.toLocaleString()} 人收藏
            </span>
          </div>
        </div>
      </div>

      {/* 介绍 */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-900">关于</h2>
        <p className="mt-2 text-zinc-600 leading-relaxed">{skill.longDescription}</p>
      </div>

      {/* 输入输出格式 */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-100 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
            <BookOpen className="h-4 w-4 text-zinc-400" />
            输入格式
          </h3>
          <p className="mt-2 text-sm text-zinc-600">{skill.inputFormat}</p>
        </div>
        <div className="rounded-xl border border-zinc-100 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
            <Check className="h-4 w-4 text-zinc-400" />
            输出格式
          </h3>
          <p className="mt-2 text-sm text-zinc-600">{skill.outputFormat}</p>
        </div>
      </div>

      {/* 使用场景 */}
      <div className="mt-6">
        <h2 className="text-lg font-semibold text-zinc-900">使用场景</h2>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {skill.useCases.map((useCase) => (
            <div key={useCase} className="rounded-xl border border-zinc-100 bg-zinc-50/50 px-4 py-3 text-sm text-zinc-600">
              {useCase}
            </div>
          ))}
        </div>
      </div>

      {/* 标签 */}
      <div className="mt-6">
        <h2 className="text-lg font-semibold text-zinc-900">标签</h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {skill.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="bg-zinc-100 text-zinc-600">
              <Tag className="mr-1 h-3 w-3" />
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      {/* 兼容智能体 */}
      {compatibleAgentList.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-zinc-900">
            兼容智能体（{compatibleAgentList.length}）
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {compatibleAgentList.map((agent) => (
              <Link
                key={agent.id}
                to={`/agent/${agent.id}`}
                className="flex items-center gap-3 rounded-xl border border-zinc-100 p-4 transition-all hover:border-zinc-200 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-zinc-900">{agent.name}</h3>
                  <div className="flex items-center gap-1 text-xs text-zinc-400">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  {agent.rating} &middot; 已使用 {agent.usageCount.toLocaleString()} 次
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 装配对话框（内联） */}
      {showAttachDialog && (
        <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-zinc-900">装配技能到你的智能体</h2>
          <p className="mt-1 text-sm text-zinc-500">
            选择一个智能体来装配 &ldquo;{skill.name}&rdquo;
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {agents.slice(0, 9).map((agent) => (
              <button
                key={agent.id}
                onClick={() => setSelectedAgent(agent.id)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                  selectedAgent === agent.id
                    ? 'border-zinc-900 bg-zinc-50'
                    : 'border-zinc-100 hover:border-zinc-200'
                }`}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">
                  <Bot className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium text-zinc-700">{agent.name}</span>
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowAttachDialog(false)}
              className="border-zinc-200 rounded-xl"
            >
              取消
            </Button>
            <Button
              onClick={handleAttach}
              disabled={!selectedAgent}
              className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl"
            >
              <Zap className="mr-2 h-4 w-4" />
              确认装配
            </Button>
          </div>
        </div>
      )}

      {/* 相关技能 */}
      <div className="mt-12 border-t border-zinc-100 pt-8">
        <h2 className="text-lg font-semibold text-zinc-900">相关技能</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {skills
            .filter((s) => s.category === skill.category && s.id !== skill.id)
            .slice(0, 3)
            .map((related) => (
              <Link
                key={related.id}
                to={`/skill/${related.id}`}
                className="rounded-xl border border-zinc-100 p-4 transition-all hover:border-zinc-200 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">
                    <Puzzle className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-zinc-900 truncate">{related.name}</h3>
                    <div className="flex items-center gap-1 text-xs text-zinc-400">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      {related.rating}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
}
