import React, { useState, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Sparkles, Loader2, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { geminiService } from '../services/geminiService';

import { cn } from '../lib/utils';

interface EditorProps {
  content: string;
  onUpdate: (content: string) => void;
  autocompleteEnabled: boolean;
  onToggleAutocomplete: (enabled: boolean) => void;
}

const MOCK_SUGGESTIONS = [
  "通过引入AI深度协同能力，将现有的被动工具升级为主动协作的“AI协同伙伴”。",
  "构建人×AI×团队的深度协同，旨在提升个人写作效率并降低团队整理成本。",
  "AI将自动识别文档结构，并针对逻辑完整度、数据支撑及受众匹配提供建议。",
  "本系统支持从微信群和腾讯会议实时读取讨论精华，自动生成任务看板。",
  "冲突检测引擎可实时对比多人编辑差异，防止事实性冲突与逻辑矛盾。"
];

export const Editor: React.FC<EditorProps> = ({ 
  content, 
  onUpdate,
  autocompleteEnabled,
  onToggleAutocomplete
}) => {
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: '在此开始输入，AI将实时为您提供续写建议...',
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onUpdate(editor.getHTML());
      if (suggestion) setSuggestion(null);
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none p-8 bg-white min-h-[70vh] shadow-sm rounded-lg relative',
      },
      handleKeyDown: (view, event) => {
        if (event.key === 'Tab' && suggestion) {
          acceptSuggestion();
          event.preventDefault();
          return true;
        }
        if (event.key === 'Escape' && suggestion) {
          setSuggestion(null);
          return true;
        }
        return false;
      }
    },
  });

  // Real-time observer
  useEffect(() => {
    if (!editor || !autocompleteEnabled) return;

    const handleTransaction = () => {
      if (isLoading) return;
      
      const text = editor.getText();
      // Only suggest when at the end of a sentence or space
      if (text.length > 5 && (text.endsWith(' ') || text.endsWith('。') || text.endsWith('？'))) {
        const timer = setTimeout(() => {
          handleAutocomplete();
        }, 800);
        return () => clearTimeout(timer);
      }
    };

    editor.on('transaction', handleTransaction);
    return () => {
      editor.off('transaction', handleTransaction);
    };
  }, [editor, autocompleteEnabled, isLoading]);

  const handleAutocomplete = async () => {
    if (!editor) return;
    
    const { view } = editor;
    const { selection } = view.state;
    const coords = view.coordsAtPos(selection.from);
    setCoords({ top: coords.top, left: coords.left });

    setIsLoading(true);
    // Demo mocking
    setTimeout(() => {
      if (Math.random() > 0.3) {
        const randomIdx = Math.floor(Math.random() * MOCK_SUGGESTIONS.length);
        setSuggestion(MOCK_SUGGESTIONS[randomIdx]);
      }
      setIsLoading(false);
    }, 500);
  };

  const acceptSuggestion = () => {
    if (!editor || !suggestion) return;
    editor.chain().focus().insertContent(suggestion).run();
    setSuggestion(null);
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto mt-6 group/editor">
      <div className="mb-4 flex items-center justify-between bg-white p-2 rounded-t-lg border-b border-slate-100 sticky top-0 z-10 shadow-sm">
        <div className="flex gap-2">
          <button 
            onClick={() => editor?.chain().focus().toggleBold().run()} 
            className="p-2 hover:bg-slate-100 rounded font-bold text-slate-700"
          >
            B
          </button>
          <button 
            onClick={() => editor?.chain().focus().toggleItalic().run()} 
            className="p-2 hover:bg-slate-100 rounded italic text-slate-700"
          >
            I
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1 self-center" />
          <button 
            onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()} 
            className="p-2 hover:bg-slate-100 rounded text-slate-700"
          >
            H1
          </button>
          <button 
            onClick={() => editor?.chain().focus().toggleBulletList().run()} 
            className="p-2 hover:bg-slate-100 rounded text-slate-700"
          >
            列表
          </button>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 mr-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">AI 智能感应</span>
            <button 
              onClick={() => onToggleAutocomplete(!autocompleteEnabled)}
              className={cn(
                "w-10 h-5 rounded-full transition-all relative flex items-center px-1 shadow-inner",
                autocompleteEnabled ? "bg-blue-600" : "bg-slate-300"
              )}
            >
              <motion.div 
                animate={{ x: autocompleteEnabled ? 20 : 0 }}
                className="w-3 h-3 bg-white rounded-full shadow-sm shadow-blue-900/20" 
              />
            </button>
          </div>

          <button
            onClick={handleAutocomplete}
            disabled={isLoading || !autocompleteEnabled}
            className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white rounded-full text-xs font-bold hover:bg-blue-700 transition-all disabled:opacity-50 shadow-md shadow-blue-200"
          >
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            手动续写 (Tab)
          </button>
        </div>
      </div>

      <EditorContent editor={editor} />

      <AnimatePresence>
        {suggestion && coords && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ 
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              pointerEvents: 'none',
              // Dynamic max width to prevent screen overflow
              maxWidth: `calc(100vw - ${coords.left}px - 60px)`,
              fontSize: '18px', // Match prose-lg text-lg (1.125rem)
              lineHeight: '28px', // Match prose-lg leading-7 (1.75rem)
              fontFamily: 'Inter, ui-sans-serif, system-ui',
              zIndex: 50,
              whiteSpace: 'pre-wrap', // Enable wrapping
              wordBreak: 'break-word'
            }}
            className="z-50 pointer-events-none"
          >
            <span className="text-slate-300 italic">
              {suggestion}
              <span className="ml-2 inline-flex items-center gap-1 not-italic text-[9px] font-black text-blue-500 bg-white/90 backdrop-blur-md px-1.5 py-0.5 rounded border border-blue-200 shadow-[0_2px_10px_-3px_rgba(37,99,235,0.2)] leading-none align-middle translate-y-[-1px]">
                TAB 采纳
              </span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
