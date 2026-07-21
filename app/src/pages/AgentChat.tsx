import { useState, useRef, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Bot, Send, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { agents, mockChatMessages } from '@/data/mock';
import type { ChatMessage } from '@/types';

const mockResponses: Record<string, string[]> = {
  default: [
    '我来帮你处理这个问题。让我先分析一下相关数据...',
    '这是一个很好的问题！根据我的分析，这里有几种方案可以供你参考。',
    '好的，我正在为你准备详细的分析报告，请稍等...',
    '这个任务我已经完成了。来看一下结果：关键指标都符合预期，以下是详细数据。',
    '我理解你的需求。让我为你提供一个最优的解决方案。',
    '根据最新的数据，我为你的需求提供了以下建议。需要我进一步深入分析某个方面吗？',
  ],
};

export default function AgentChat() {
  const { id } = useParams<{ id: string }>();
  const agent = agents.find((a) => a.id === id);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const existing = mockChatMessages[id || ''] || [];
    if (existing.length > 0) {
      setMessages(existing);
    }
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: `u${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const responses = mockResponses.default;
    const delay = 800 + Math.random() * 1500;

    setTimeout(() => {
      const agentMsg: ChatMessage = {
        id: `a${Date.now()}`,
        role: 'agent',
        content: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, agentMsg]);
      setIsTyping(false);
    }, delay);
  };

  if (!agent) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-zinc-900">智能体未找到</h2>
        <Link to="/" className="mt-6 inline-block">
          <Button variant="outline" className="border-zinc-200">
            <ArrowLeft className="mr-2 h-4 w-4" /> 返回发现广场
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-3xl flex-col px-6">
      {/* 对话头部 */}
      <div className="flex items-center gap-4 border-b border-zinc-100 py-4">
        <Link to={`/agent/${agent.id}`} className="text-zinc-400 hover:text-zinc-600 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-semibold text-zinc-900">{agent.name}</h2>
          <p className="text-xs text-zinc-400">{isTyping ? '正在输入...' : '在线'}</p>
        </div>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto py-6 space-y-4">
        {messages.length === 0 && (
          <div className="py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 mx-auto">
              <Bot className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-semibold text-zinc-700">开始对话</h3>
            <p className="mt-1 text-sm text-zinc-400">
              向 {agent.name} 提问，它可以帮你处理 {agent.category} 相关的工作。
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
          >
            {msg.role === 'agent' && (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 shrink-0">
                <Bot className="h-4 w-4" />
              </div>
            )}
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-50 text-zinc-700'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              <span
                className={`mt-1 block text-right text-[10px] ${
                  msg.role === 'user' ? 'text-zinc-300' : 'text-zinc-400'
                }`}
              >
                {msg.timestamp}
              </span>
            </div>
            {msg.role === 'user' && (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white shrink-0">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 shrink-0">
              <Bot className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-1 rounded-2xl bg-zinc-50 px-4 py-3">
              <span className="h-2 w-2 rounded-full bg-zinc-300 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="h-2 w-2 rounded-full bg-zinc-300 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="h-2 w-2 rounded-full bg-zinc-300 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 输入区 */}
      <div className="border-t border-zinc-100 py-4">
        <div className="flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`给 ${agent.name} 发送消息...`}
            className="flex-1 rounded-xl border-zinc-200 bg-zinc-50"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim()}
            className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-2 text-center text-xs text-zinc-300">
          此为模拟对话，智能体回复为演示预设内容
        </p>
      </div>
    </div>
  );
}
