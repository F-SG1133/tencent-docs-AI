import React, { useState, useCallback, useEffect } from 'react';
import { 
  FileText, 
  Share2, 
  Settings, 
  Bell, 
  Search, 
  MoreHorizontal,
  Cloud,
  Users,
  LayoutDashboard,
  Zap,
  Sparkles,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { Editor } from './components/Editor';
import { CollaborationBoard } from './components/CollaborationBoard';
import { DocState, Task } from './types';
import { geminiService } from './services/geminiService';
import { cn } from './lib/utils';

const INITIAL_STATE: DocState = {
  title: "腾讯文档AI协同引擎 规划草案",
  content: "<h1>项目愿景</h1><p>打造一个让AI像人一样参与协作的文档平台...</p>",
  progress: 35,
  risks: ["核心痛点定义尚不明确", "缺少具体技术实施细节"],
  tasks: [
    { id: '1', title: '细化AI分析算法', role: '技术开发', status: 'todo' },
    { id: '2', title: '设计协同看板原型', role: '产品设计', status: 'done' },
    { id: '3', title: '补充会议转文档逻辑', role: '技术开发', status: 'todo' }
  ],
  comments: [],
  conflicts: [
    { id: 'c1', type: 'logic', description: '第2章与第5章关于“离线模式”的描述存在逻辑矛盾。', recommendation: '建议统一采用第5章的“异步增量编码”方案。' },
    { id: 'c2', type: 'style', description: '文末部分写作风格过于口语化，与前文严谨的技术规格书不符。', recommendation: 'AI 已为您准备了正式版改写建议。' }
  ],
  discussion: [
    { id: 'd1', author: '小明', text: '我觉得AI对话框可以再小一点', isAI: false, timestamp: '12:05' },
    { id: 'd2', author: 'AI 协同伙伴', text: '@小明 如果对话框过小可能会影响长文本生成的阅读体验。建议采用浮动侧边栏设计。我刚才已经将此项加入待办。', isAI: true, timestamp: '12:06' },
    { id: 'd3', author: '小红', text: '赞同，侧边栏更符合习惯。', isAI: false, timestamp: '12:10' }
  ],
  isAnalyzing: false,
  activeTab: 'personal',
  autocompleteEnabled: true
};

export default function App() {
  const [state, setState] = useState<DocState>(INITIAL_STATE);

  const handleUpdateContent = (content: string) => {
    setState(prev => ({ ...prev, content }));
  };

  const runGlobalAnalysis = async () => {
    setState(prev => ({ ...prev, isAnalyzing: true }));
    try {
      const analysis = await geminiService.analyzeDocument(state.content);
      setState(prev => ({
        ...prev,
        progress: analysis.progress || prev.progress,
        risks: analysis.risks || prev.risks,
        tasks: [
          ...prev.tasks,
          ...(analysis.tasks || []).map((t: any, i: number) => ({
            id: `ai-${Date.now()}-${i}`,
            title: t.title,
            role: t.role,
            status: 'todo'
          }))
        ],
        isAnalyzing: false
      }));
    } catch (error) {
      setState(prev => ({ ...prev, isAnalyzing: false }));
    }
  };

  const handleToggleTask = (id: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, status: t.status === 'done' ? 'todo' : 'done' } : t)
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <input 
              value={state.title}
              onChange={(e) => setState(prev => ({ ...prev, title: e.target.value }))}
              className="text-sm font-semibold focus:outline-none focus:bg-slate-50 px-2 py-1 rounded"
            />
            <div className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
              <Cloud className="w-3 h-3" />
              已保存
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex -space-x-2 mr-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold overflow-hidden">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} alt="avatar" />
              </div>
            ))}
            <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-50 text-blue-600 flex items-center justify-center text-[10px] font-bold">
              +5
            </div>
          </div>
          
          <div className="flex items-center gap-2 border-r border-slate-200 pr-4">
            <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <Search className="w-4 h-4 text-slate-500" />
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-full transition-colors relative">
              <Bell className="w-4 h-4 text-slate-500" />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-red-500 rounded-full" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition">
              <Share2 className="w-4 h-4" />
              分享
            </button>
            <button className="p-2 hover:bg-slate-100 rounded">
              <MoreHorizontal className="w-5 h-5 text-slate-500" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Mini */}
        <aside className="w-14 bg-white border-r border-slate-200 flex flex-col items-center py-6 gap-6">
          <button 
            onClick={() => setState(prev => ({ ...prev, activeTab: 'personal' }))}
            className={cn("p-2 rounded-lg transition", state.activeTab === 'personal' ? "text-blue-600 bg-blue-50" : "text-slate-400 hover:bg-slate-100")}
            title="个人深度协同"
          >
            <FileText className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setState(prev => ({ ...prev, activeTab: 'team' }))}
            className={cn("p-2 rounded-lg transition", state.activeTab === 'team' ? "text-blue-600 bg-blue-50" : "text-slate-400 hover:bg-slate-100")}
            title="团队协同引擎"
          >
            <LayoutDashboard className="w-6 h-6" />
          </button>
          <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg">
            <Users className="w-6 h-6" />
          </button>
          <div className="mt-auto pb-4 flex flex-col gap-4">
            <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg">
              <Zap className="w-6 h-6" />
            </button>
            <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg">
              <Settings className="w-6 h-6" />
            </button>
          </div>
        </aside>

        {/* Editor Area */}
        <main className="flex-1 overflow-y-auto pt-10 pb-20 px-6 scroll-smooth custom-scrollbar">
          <div className="max-w-4xl mx-auto flex items-center justify-between mb-8">
            <div className="flex gap-4">
              <button className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-bold hover:bg-slate-50 transition shadow-sm text-slate-600">
                语义结构化排版
              </button>
              <button 
                onClick={runGlobalAnalysis}
                disabled={state.isAnalyzing}
                className="px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded text-xs font-bold hover:opacity-90 transition shadow-sm flex items-center gap-2"
              >
                {state.isAnalyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                {state.activeTab === 'personal' ? '提升逻辑性建议' : '一键团队分析'}
              </button>
            </div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-black">
              {state.activeTab === 'personal' ? '个人 AI 协同模式' : '团队同步模式'}
            </div>
          </div>
          
          <Editor 
            content={state.content} 
            onUpdate={handleUpdateContent} 
            autocompleteEnabled={state.autocompleteEnabled}
            onToggleAutocomplete={(enabled) => setState(prev => ({ ...prev, autocompleteEnabled: enabled }))}
          />
        </main>

        {/* Collaboration Sidebar - Only shown in Team View */}
        {state.activeTab === 'team' && (
          <CollaborationBoard 
            state={state} 
            onToggleTask={handleToggleTask}
            onAddTask={(t) => setState(prev => ({ 
              ...prev, 
              tasks: [...prev.tasks, { id: Date.now().toString(), title: t.title || '新任务', role: t.role || '未分配', status: 'todo' }] 
            }))}
          />
        )}
      </div>

      {/* Footer / Status */}
      <footer className="h-8 bg-white border-t border-slate-200 px-4 flex items-center justify-between text-[10px] text-slate-500">
        <div className="flex items-center gap-4">
          <span>当前模式: <b className="text-blue-600">{state.activeTab === 'personal' ? '个人专注' : '团队协作'}</b></span>
          <span>字数: {state.content.replace(/<[^>]*>/g, '').length}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="font-medium">AI 协同引擎服务连接正常</span>
        </div>
      </footer>
    </div>
  );
}
