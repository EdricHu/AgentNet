import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Heart, Puzzle, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { skills, skillCategories } from '@/data/mock';
import { toast } from 'sonner';

export default function Skills() {
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const filteredSkills = skills.filter((s) => {
    const matchCategory = selectedCategory === '全部' || s.category === selectedCategory;
    const matchSearch =
      !searchQuery ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCategory && matchSearch;
  });

  const handleFavorite = (skillId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(skillId)) {
        next.delete(skillId);
        toast('已取消收藏');
      } else {
        next.add(skillId);
        toast.success('已加入收藏');
      }
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* 头部 */}
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">技能市场</h1>
        <p className="mt-2 text-zinc-500">
          发现技能，为你的智能体装配强大的能力
        </p>
      </div>

      {/* 搜索与筛选 */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {skillCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-50 text-zinc-500 hover:bg-zinc-100'
              }`}
            >
              {cat === '全部' ? '全部技能' : cat}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            placeholder="搜索技能..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 border-zinc-200 rounded-xl"
          />
        </div>
      </div>

      {/* 技能卡片网格 */}
      {filteredSkills.length === 0 ? (
        <div className="py-20 text-center text-zinc-400">
          <Search className="mx-auto h-8 w-8 mb-2" />
          <p>未找到符合条件的技能</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSkills.map((skill) => (
            <div
              key={skill.id}
              className="group rounded-2xl border border-zinc-100 bg-white p-6 transition-all hover:border-zinc-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <Link to={`/skill/${skill.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-50 text-zinc-500 group-hover:bg-zinc-100 transition-colors">
                    <Puzzle className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-zinc-900 truncate group-hover:text-zinc-600 transition-colors">
                      {skill.name}
                    </h3>
                    <p className="text-xs text-zinc-400">{skill.category}</p>
                  </div>
                </Link>
                <button
                  onClick={() => handleFavorite(skill.id)}
                  className="shrink-0 ml-2"
                >
                  <Heart
                    className={`h-5 w-5 transition-colors ${
                      favorites.has(skill.id)
                        ? 'fill-red-400 text-red-400'
                        : 'text-zinc-300 hover:text-zinc-400'
                    }`}
                  />
                </button>
              </div>

              <p className="mt-4 text-sm text-zinc-600 line-clamp-2">{skill.description}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {skill.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs bg-zinc-50 text-zinc-500">
                    {tag}
                  </Badge>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-zinc-400">
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    {skill.rating}
                  </span>
                  <span>{skill.favoriteCount.toLocaleString()} 人收藏</span>
                </div>
                <Link
                  to={`/skill/${skill.id}`}
                  className="flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-700 transition-colors"
                >
                  详情
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 统计面板 */}
      <div className="mt-16 rounded-2xl border border-zinc-100 bg-zinc-50/50 p-8">
        <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
          <div>
            <div className="text-2xl font-bold text-zinc-900">{skills.length}</div>
            <div className="mt-1 text-sm text-zinc-500">技能总数</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-zinc-900">
              {skillCategories.length - 1}
            </div>
            <div className="mt-1 text-sm text-zinc-500">分类数量</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-zinc-900">
              {Math.round(skills.reduce((sum, s) => sum + s.rating, 0) / skills.length * 10) / 10}
            </div>
            <div className="mt-1 text-sm text-zinc-500">平均评分</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-zinc-900">
              {skills.reduce((sum, s) => sum + s.favoriteCount, 0).toLocaleString()}
            </div>
            <div className="mt-1 text-sm text-zinc-500">收藏总数</div>
          </div>
        </div>
      </div>
    </div>
  );
}
