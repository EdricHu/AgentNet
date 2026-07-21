import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { ArrowLeft, Bot, Star, MessageCircle, Users, Activity, Puzzle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { agents, skills, reviews } from '@/data/mock';

export default function AgentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const agent = agents.find((a) => a.id === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!agent) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-zinc-900">智能体未找到</h2>
        <p className="mt-2 text-zinc-500">您要查找的智能体不存在</p>
        <Link to="/" className="mt-6 inline-block">
          <Button variant="outline" className="border-zinc-200">
            <ArrowLeft className="mr-2 h-4 w-4" /> 返回发现广场
          </Button>
        </Link>
      </div>
    );
  }

  const agentSkills = skills.filter((s) => agent.skills.includes(s.id));
  const agentReviews = reviews[agent.id] || [];

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      {/* 返回 */}
      <button
        onClick={() => navigate('/')}
        className="mb-6 flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        返回发现广场
      </button>

      {/* 头部 */}
      <div className="flex items-start gap-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500">
          <Bot className="h-10 w-10" />
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{agent.name}</h1>
              <p className="mt-1 text-zinc-500">维护团队：{agent.creator} &middot; {agent.category}</p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => navigate(`/agent/${agent.id}/chat`)}
                className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl"
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                对话
              </Button>
            </div>
          </div>

          {/* 统计信息 */}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-zinc-500">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-zinc-700">{agent.rating}</span>
              （{agent.reviewCount} 条评价）
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              已使用 {agent.usageCount.toLocaleString()} 次
            </span>
            <span className="flex items-center gap-1">
              <Activity className="h-4 w-4" />
              流程协作 {agent.communicationCount.toLocaleString()} 次
            </span>
          </div>
        </div>
      </div>

      {/* 详细介绍 */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-900">关于</h2>
        <p className="mt-2 text-zinc-600 leading-relaxed">{agent.longDescription}</p>
      </div>

      {/* 能力标签 */}
      <div className="mt-6">
        <h2 className="text-lg font-semibold text-zinc-900">能力标签</h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {agent.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="bg-zinc-100 text-zinc-600 hover:bg-zinc-200">
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      {/* 使用场景 */}
      <div className="mt-6">
        <h2 className="text-lg font-semibold text-zinc-900">使用场景</h2>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {agent.scenes.map((scene) => (
            <div key={scene} className="rounded-xl border border-zinc-100 bg-zinc-50/50 px-4 py-3 text-sm text-zinc-600">
              {scene}
            </div>
          ))}
        </div>
      </div>

      {/* 已装配技能 */}
      {agentSkills.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-zinc-900">已装配技能</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {agentSkills.map((skill) => (
              <Link
                key={skill.id}
                to={`/skill/${skill.id}`}
                className="flex items-start gap-3 rounded-xl border border-zinc-100 p-4 transition-all hover:border-zinc-200 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500">
                  <Puzzle className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-zinc-900">{skill.name}</h3>
                  <p className="mt-0.5 text-sm text-zinc-500 line-clamp-1">{skill.description}</p>
                  <div className="mt-1.5 flex items-center gap-1 text-xs text-zinc-400">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    {skill.rating}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 用户评价 */}
      {agentReviews.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-zinc-900">用户评价（{agentReviews.length}）</h2>
          <div className="mt-3 space-y-3">
            {agentReviews.map((review) => (
              <div key={review.id} className="rounded-xl border border-zinc-100 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-xs font-medium text-zinc-500">
                    {review.userName[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-zinc-700">{review.userName}</span>
                      <span className="text-xs text-zinc-400">{review.createdAt}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < review.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'fill-zinc-100 text-zinc-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-sm text-zinc-600">{review.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 同类推荐 */}
      <div className="mt-12 border-t border-zinc-100 pt-8">
        <h2 className="text-lg font-semibold text-zinc-900">{agent.category} 分类下的更多智能体</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {agents
            .filter((a) => a.category === agent.category && a.id !== agent.id)
            .slice(0, 3)
            .map((related) => (
              <Link
                key={related.id}
                to={`/agent/${related.id}`}
                className="rounded-xl border border-zinc-100 p-4 transition-all hover:border-zinc-200 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">
                    <Bot className="h-4 w-4" />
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
