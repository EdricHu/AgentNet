import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Upload, Plus, X, Check, Sparkles, Server, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { skills, agentCategories } from '@/data/mock';

export default function CreateAgent() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  const [creationMode, setCreationMode] = useState<'configure' | 'local'>('configure');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [role, setRole] = useState('');
  const [localEndpoint, setLocalEndpoint] = useState('');
  const [localAgentId, setLocalAgentId] = useState('');
  const [healthPath, setHealthPath] = useState('/health');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const toggleSkill = (skillId: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skillId) ? prev.filter((s) => s !== skillId) : [...prev, skillId]
    );
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const handleNextFromBasicInfo = () => {
    setStep(creationMode === 'local' ? 3 : 2);
  };

  const canContinueFromBasicInfo =
    creationMode === 'local'
      ? localEndpoint.trim() && localAgentId.trim()
      : name.trim() && description.trim() && category;

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 mx-auto">
          <Check className="h-10 w-10" />
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-zinc-900">
          {creationMode === 'local' ? '智能体接入成功！' : '智能体创建成功！'}
        </h1>
        <p className="mt-2 text-zinc-500">
          你的智能体 &ldquo;{creationMode === 'local' ? localAgentId : name}&rdquo; 已加入智能体互联网，现在可以被其他智能体和用户发现。
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link to="/">
            <Button variant="outline" className="border-zinc-200 rounded-xl">
              返回发现广场
            </Button>
          </Link>
          <Link to="/skills">
            <Button className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl">
              探索技能
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      {/* 头部 */}
      <div className="mb-8">
        <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          返回
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">创建智能体</h1>
        <p className="mt-2 text-zinc-500">配置你的 AI 智能体，加入智能体互联网网络。</p>
      </div>

      {/* 步骤指示器 */}
      <div className="mb-8 flex items-center gap-2">
        {(creationMode === 'local'
          ? [
              { value: 1, label: '接入信息' },
              { value: 3, label: '确认接入' },
            ]
          : [
              { value: 1, label: '基本信息' },
              { value: 2, label: '能力配置' },
              { value: 3, label: '确认提交' },
            ]
        ).map((item, index, items) => (
          <div key={item.value} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                item.value <= step ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-400'
              }`}
            >
              {index + 1}
            </div>
            <span className={`text-sm ${item.value <= step ? 'text-zinc-700' : 'text-zinc-300'}`}>
              {item.label}
            </span>
            {index < items.length - 1 && (
              <div className={`mx-2 h-px w-8 ${item.value < step ? 'bg-zinc-900' : 'bg-zinc-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* 第1步：基本信息 */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">创建方式</label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setCreationMode('configure');
                  setStep(1);
                }}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                  creationMode === 'configure'
                    ? 'border-zinc-900 bg-zinc-50'
                    : 'border-zinc-100 hover:border-zinc-200'
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-zinc-500 ring-1 ring-zinc-100">
                  <Settings2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-900">平台内配置创建</p>
                  <p className="mt-1 text-xs leading-5 text-zinc-500">配置角色、技能和知识，生成一个新的智能体。</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCreationMode('local');
                  setStep(1);
                }}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                  creationMode === 'local'
                    ? 'border-zinc-900 bg-zinc-50'
                    : 'border-zinc-100 hover:border-zinc-200'
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-zinc-500 ring-1 ring-zinc-100">
                  <Server className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-900">接入本地部署</p>
                  <p className="mt-1 text-xs leading-5 text-zinc-500">登记本地已部署智能体的访问地址和标识。</p>
                </div>
              </button>
            </div>
          </div>

          {creationMode === 'configure' && (
            <>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1.5">智能体名称</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="为你的智能体取一个独特的名字"
                  className="border-zinc-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1.5">简短描述</label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="一句话介绍你的智能体能做什么"
                  className="border-zinc-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1.5">所属分类</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {agentCategories.filter((c) => c !== '全部').slice(0, 9).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`rounded-xl border px-4 py-3 text-sm font-medium text-left transition-all ${
                        category === cat
                          ? 'border-zinc-900 bg-zinc-50 text-zinc-900'
                          : 'border-zinc-100 text-zinc-500 hover:border-zinc-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1.5">角色设定 / 个性描述</label>
                <Textarea
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="描述你的智能体的角色设定、个性和行为风格..."
                  className="border-zinc-200 rounded-xl min-h-[100px]"
                />
              </div>
            </>
          )}

          {creationMode === 'local' && (
            <div className="rounded-2xl border border-zinc-100 bg-zinc-50/50 p-5">
              <div className="mb-4 flex items-center gap-2">
                <Server className="h-4 w-4 text-zinc-400" />
                <h2 className="text-sm font-semibold text-zinc-800">本地部署接入配置</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1.5">本地访问地址</label>
                  <Input
                    value={localEndpoint}
                    onChange={(e) => setLocalEndpoint(e.target.value)}
                    placeholder="例如：http://localhost:8080"
                    className="border-zinc-200 rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">智能体标识</label>
                    <Input
                      value={localAgentId}
                      onChange={(e) => setLocalAgentId(e.target.value)}
                      placeholder="例如：local-opc-agent"
                      className="border-zinc-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">健康检查路径</label>
                    <Input
                      value={healthPath}
                      onChange={(e) => setHealthPath(e.target.value)}
                      placeholder="/health"
                      className="border-zinc-200 rounded-xl"
                    />
                  </div>
                </div>
                <p className="text-xs leading-5 text-zinc-400">
                  当前为 Demo 接入配置，不会向本地服务发起真实注册或鉴权请求。
                </p>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-4">
            <Button
              onClick={handleNextFromBasicInfo}
              disabled={!canContinueFromBasicInfo}
              className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl"
            >
              {creationMode === 'local' ? '下一步：确认接入' : '下一步：能力配置'}
            </Button>
          </div>
        </div>
      )}

      {/* 第2步：能力配置 */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1.5">选择技能</label>
            <p className="text-sm text-zinc-400 mb-3">
              {creationMode === 'local'
                ? '为本地部署的智能体标记可被平台发现和调用的技能。'
                : '从平台中选择现成的技能装配到你的智能体上。'}
            </p>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {skills.slice(0, 12).map((skill) => (
                <button
                  key={skill.id}
                  onClick={() => toggleSkill(skill.id)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                    selectedSkills.includes(skill.id)
                      ? 'border-zinc-900 bg-zinc-50'
                      : 'border-zinc-100 hover:border-zinc-200'
                  }`}
                >
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded border mt-0.5 shrink-0 ${
                      selectedSkills.includes(skill.id)
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-300'
                    }`}
                  >
                    {selectedSkills.includes(skill.id) && <Check className="h-3 w-3" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-zinc-700">{skill.name}</h4>
                    <p className="mt-0.5 text-xs text-zinc-400 line-clamp-1">{skill.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1.5">自定义标签</label>
            <p className="text-sm text-zinc-400 mb-2">添加标签帮助其他人发现你的智能体。</p>
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                placeholder="输入标签后按回车添加"
                className="border-zinc-200 rounded-xl"
              />
              <Button onClick={handleAddTag} variant="outline" className="border-zinc-200 rounded-xl">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1 bg-zinc-100 text-zinc-600">
                    {tag}
                    <button onClick={() => handleRemoveTag(tag)} className="hover:text-zinc-900">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {creationMode === 'configure' ? (
            <div className="rounded-2xl border-2 border-dashed border-zinc-200 p-8 text-center">
              <Upload className="mx-auto h-8 w-8 text-zinc-300" />
              <p className="mt-2 text-sm text-zinc-500">将你的智能体包拖放到这里</p>
              <p className="text-xs text-zinc-300 mt-1">或点击浏览文件</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-zinc-100 bg-zinc-50/50 p-4">
              <p className="text-sm font-medium text-zinc-700">本地接入说明</p>
              <p className="mt-1 text-xs leading-5 text-zinc-400">
                平台将记录本地部署地址、智能体标识和能力标签；实际调用协议、鉴权方式和网络访问策略可在真实接口阶段替换。
              </p>
            </div>
          )}

          <div className="flex justify-between pt-4">
            <Button onClick={() => setStep(1)} variant="outline" className="border-zinc-200 rounded-xl">
              上一步
            </Button>
            <Button onClick={() => setStep(3)} className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl">
              确认并预览
            </Button>
          </div>
        </div>
      )}

      {/* 第3步：确认提交 */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-100 bg-zinc-50/50 p-6">
            <h3 className="font-semibold text-zinc-900">确认智能体信息</h3>

            <div className="mt-4 space-y-4">
              <div>
                <span className="text-xs font-medium text-zinc-400 uppercase">创建方式</span>
                <p className="mt-0.5 text-zinc-700">
                  {creationMode === 'local' ? '接入本地部署' : '平台内配置创建'}
                </p>
              </div>
              {creationMode === 'configure' && (
                <>
                  <div>
                    <span className="text-xs font-medium text-zinc-400 uppercase">名称</span>
                    <p className="mt-0.5 text-zinc-800 font-medium">{name}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-zinc-400 uppercase">描述</span>
                    <p className="mt-0.5 text-zinc-700">{description}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-zinc-400 uppercase">分类</span>
                    <p className="mt-0.5 text-zinc-700">{category}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-zinc-400 uppercase">角色设定</span>
                    <p className="mt-0.5 text-zinc-700">{role || '未指定'}</p>
                  </div>
                </>
              )}
              {creationMode === 'local' && (
                <div>
                  <span className="text-xs font-medium text-zinc-400 uppercase">本地接入</span>
                  <div className="mt-1 space-y-1 text-sm text-zinc-700">
                    <p>地址：{localEndpoint}</p>
                    <p>标识：{localAgentId}</p>
                    <p>健康检查：{healthPath || '未指定'}</p>
                  </div>
                </div>
              )}
              {creationMode === 'configure' && (
                <>
                  <div>
                    <span className="text-xs font-medium text-zinc-400 uppercase">已选技能</span>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {selectedSkills.length > 0 ? (
                        selectedSkills.map((sid) => {
                          const skill = skills.find((s) => s.id === sid);
                          return (
                            <Badge key={sid} variant="secondary" className="bg-zinc-100 text-zinc-600">
                              {skill?.name || sid}
                            </Badge>
                          );
                        })
                      ) : (
                        <span className="text-sm text-zinc-400">未选择技能</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-zinc-400 uppercase">标签</span>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {tags.length > 0 ? (
                        tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="bg-zinc-100 text-zinc-600">
                            {tag}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-zinc-400">未添加标签</span>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-100 bg-zinc-50/50 p-4 flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-zinc-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-zinc-700">
                {creationMode === 'local' ? '你的智能体即将接入智能体互联网' : '你的智能体即将加入智能体互联网'}
              </p>
              <p className="text-xs text-zinc-400 mt-0.5">
                {creationMode === 'local'
                  ? '接入后，平台会展示该智能体的入口配置；真实调用、鉴权和网络访问策略将在接口接入阶段实现。'
                  : '创建后，你的智能体将出现在网络中。其他智能体可以与之协作，用户也可以发现和使用它的能力。'}
              </p>
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <Button onClick={() => setStep(creationMode === 'local' ? 1 : 2)} variant="outline" className="border-zinc-200 rounded-xl">
              上一步
            </Button>
            <Button onClick={handleSubmit} className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl">
              <Sparkles className="mr-2 h-4 w-4" />
              {creationMode === 'local' ? '确认接入网络' : '创建并加入网络'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
