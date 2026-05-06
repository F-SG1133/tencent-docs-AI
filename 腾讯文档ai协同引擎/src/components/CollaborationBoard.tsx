import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  AlertCircle, 
  TrendingUp, 
  Users,
  MessageSquare,
  Plus,
  MessageCircle,
  FileDown,
  ChevronRight,
  Video,
  FileText
} from 'lucide-react';
import { motion } from 'motion/react';
import { DocState, Task } from '../types';
import { cn } from '../lib/utils';

interface CollaborationBoardProps {
  state: DocState;
  onAddTask: (task: Partial<Task>) => void;
  onToggleTask: (id: string) => void;
}

export const CollaborationBoard: React.FC<CollaborationBoardProps> = ({ 
  state, 
  onAddTask,
  onToggleTask 
}) => {
  const [isImporting, setIsImporting] = useState<'wechat' | 'meeting' | null>(null);

  const handleImport = (type: 'wechat' | 'meeting') => {
    setIsImporting(type);
    setTimeout(() => {
      const newTitle = type === 'wechat' ? '微信群讨论：关于产品定位的反馈' : '腾讯会议：5月6日周会纪要';
      onAddTask({ title: newTitle, role: type === 'wechat' ? '产品组' : '技术组' });
      setIsImporting(null);
    }, 1500);
  };

  return (
    <div className="w-80 border-l border-slate-200 bg-white h-screen overflow-y-auto hidden lg:flex flex-col sticky top-0 shadow-[-10px_0_15px_-3px_rgba(0,0,0,0.02)]">
      <div className="p-6">
        <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          团队协作面板
        </h2>

        {/* 外部数据导入 */}
        <div className="mb-8 space-y-2">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">外部数据同步</h3>
          <button 
            onClick={() => handleImport('wechat')}
            disabled={!!isImporting}
            className="w-full flex items-center gap-3 p-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl transition-all border border-emerald-100 group"
          >
            <div className="p-2 bg-white rounded-lg shadow-sm group-hover:scale-110 transition-transform">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-[11px] font-bold">微信群导入</div>
              <div className="text-[9px] opacity-70">同步群聊记录并分析待办</div>
            </div>
            {isImporting === 'wechat' && <div className="ml-auto w-3 h-3 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin" />}
          </button>

          <button 
            onClick={() => handleImport('meeting')}
            disabled={!!isImporting}
            className="w-full flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl transition-all border border-blue-100 group"
          >
            <div className="p-2 bg-white rounded-lg shadow-sm group-hover:scale-110 transition-transform">
              <Video className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-[11px] font-bold">腾讯会议导入</div>
              <div className="text-[9px] opacity-70">提取会议视频/音频转为紀要</div>
            </div>
            {isImporting === 'meeting' && <div className="ml-auto w-3 h-3 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />}
          </button>
        </div>
        
        <div className="mb-8 bg-slate-50 rounded-xl p-4">
          <div className="flex justify-between items-end mb-2">
            <span className="text-xs text-slate-500 font-medium">团队文档完成度</span>
            <span className="text-xl font-bold font-mono text-blue-600">{state.progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-blue-600"
              initial={{ width: 0 }}
              animate={{ width: `${state.progress}%` }}
              transition={{ duration: 1 }}
            />
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">待办事项分配</h3>
            <button onClick={() => onAddTask({})} className="p-1 hover:bg-slate-100 rounded text-slate-400">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-2">
            {state.tasks.map((task) => (
              <motion.div 
                key={task.id}
                layout
                className={cn(
                  "group flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer",
                  task.status === 'done' ? "bg-slate-50 border-transparent opacity-60" : "bg-white border-slate-200 shadow-sm hover:border-blue-200"
                )}
                onClick={() => onToggleTask(task.id)}
              >
                <div className="mt-0.5">
                  {task.status === 'done' ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300" />
                  )}
                </div>
                <div className="flex-1">
                  <p className={cn("text-xs font-semibold text-slate-700", task.status === 'done' && "line-through text-slate-400")}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <div className="px-1.5 py-0.5 bg-slate-100 rounded text-[9px] text-slate-500 flex items-center gap-1 font-bold">
                       <Users className="w-2.5 h-2.5" />
                       {task.role}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-orange-500" />
            多人协作冲突检测
          </h3>
          <div className="space-y-3">
            {state.conflicts.map((conflict, i) => (
              <div key={i} className="text-[11px] p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
                <div className="flex items-center gap-1.5 mb-2">
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-[8px] font-black uppercase",
                    conflict.type === 'logic' ? "bg-purple-100 text-purple-600" : "bg-blue-100 text-blue-600"
                  )}>
                    {conflict.type === 'logic' ? '逻辑冲突' : '风格不一'}
                  </span>
                </div>
                <p className="text-slate-600 mb-2 leading-relaxed">{conflict.description}</p>
                <div className="p-2 bg-slate-50 border border-dashed border-slate-200 rounded-lg text-blue-700 font-medium">
                  <p className="text-[9px] uppercase tracking-tighter opacity-50 mb-1">推荐统一版本</p>
                  {conflict.recommendation}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <MessageCircle className="w-3.5 h-3.5 text-blue-500" />
            AI 参与团队讨论
          </h3>
          <div className="bg-slate-50 rounded-2xl p-4 space-y-4">
            <div className="max-h-60 overflow-y-auto space-y-3 scrollbar-hide">
              {state.discussion.map((msg) => (
                <div key={msg.id} className={cn("flex flex-col", msg.isAI ? "items-start" : "items-end")}>
                  <div className="flex items-center gap-1 mb-1">
                    <span className="text-[9px] font-bold text-slate-400">{msg.author}</span>
                    <span className="text-[8px] text-slate-300">{msg.timestamp}</span>
                  </div>
                  <div className={cn(
                    "px-3 py-2 rounded-2xl text-[11px] leading-snug max-w-[90%]",
                    msg.isAI 
                      ? "bg-blue-600 text-white rounded-tl-none shadow-blue-100 shadow-lg" 
                      : "bg-white border border-slate-200 text-slate-700 rounded-tr-none shadow-sm"
                  )}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="发送给团队或 @AI..." 
                className="w-full bg-white border border-slate-200 rounded-full py-2 px-4 text-[11px] focus:outline-none focus:border-blue-400"
              />
              <button className="absolute right-2 top-1.5 p-1 bg-blue-600 text-white rounded-full">
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
            文档健康度报告
          </h3>
          <div className="space-y-2">
            {state.risks.map((risk, i) => (
              <div key={i} className="text-[11px] p-3 bg-amber-50 border border-amber-100 rounded-lg text-amber-800 flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-amber-400 rounded-full mt-1 shrink-0" />
                {risk}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-[11px] text-blue-900 leading-relaxed italic">
            AI 识别到多处拼写错误与格式不统一，建议一键格式化。
          </div>
          <button className="w-full mt-3 flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg transition text-[10px] font-bold text-slate-500 group">
            查看历史协作动态
            <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
