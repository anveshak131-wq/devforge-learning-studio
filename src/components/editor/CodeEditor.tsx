import React, { useRef, useState, useEffect } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { Play, RotateCcw, Copy, Check, Sparkles, ArrowRight, RefreshCw, Code2 } from 'lucide-react';
import { Language } from '../../types';

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  language: Language;
  onRun?: () => void;
  onVerify?: () => void;
  onSubmitAndProceed?: () => void;
  onReset?: () => void;
  isRunning?: boolean;
  isVerifying?: boolean;
  hasTests?: boolean;
  isReadyToSubmit?: boolean;
  submitLabel?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  onChange,
  language,
  onRun,
  onVerify,
  onSubmitAndProceed,
  onReset,
  isRunning = false,
  isVerifying = false,
  hasTests = false,
  isReadyToSubmit = false,
  submitLabel
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditorReady, setIsEditorReady] = useState(false);
  const [isSlowLoad, setIsSlowLoad] = useState(false);
  const [usePlainEditor, setUsePlainEditor] = useState(false);
  const [editorRetryKey, setEditorRetryKey] = useState(0);
  const editorRef = useRef<any>(null);

  useEffect(() => {
    if (isEditorReady || usePlainEditor) return;
    setIsSlowLoad(false);
    const timer = setTimeout(() => {
      setIsSlowLoad(true);
    }, 6500);
    return () => clearTimeout(timer);
  }, [isEditorReady, usePlainEditor, editorRetryKey]);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    setIsEditorReady(true);
    setIsSlowLoad(false);

    // Configure editor preferences
    editor.updateOptions({
      fontSize: 13.5,
      lineHeight: 22,
      fontFamily: "'JetBrains Mono', 'Fira Code', Menlo, monospace",
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      padding: { top: 12, bottom: 12 },
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      renderWhitespace: 'selection',
      suggestOnTriggerCharacters: true,
      tabSize: 2
    });

    // Add keyboard shortcuts: Cmd+Enter or Ctrl+Enter to Run / Verify / Submit
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      if (isReadyToSubmit && onSubmitAndProceed) {
        onSubmitAndProceed();
      } else if (hasTests && onVerify) {
        onVerify();
      } else if (onRun) {
        onRun();
      }
    });
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const triggerShortcutAction = () => {
    if (isReadyToSubmit && onSubmitAndProceed) {
      onSubmitAndProceed();
    } else if (hasTests && onVerify) {
      onVerify();
    } else if (onRun) {
      onRun();
    }
  };

  const monacoLanguage = 
    language === 'sql' ? 'sql' :
    language === 'typescript' ? 'typescript' :
    language === 'python' ? 'python' :
    language === 'r' ? 'r' :
    language === 'java' ? 'java' :
    language === 'cpp' ? 'cpp' :
    language === 'golang' ? 'go' :
    language === 'rust' ? 'rust' :
    language === 'html' ? 'html' :
    language === 'css' ? 'css' :
    (language === 'bash' || language === 'docker' || language === 'git' || language === 'cloud') ? 'shell' :
    'javascript';

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      {/* Editor Header Toolbar */}
      <div className="h-10 bg-[#181818] border-b border-slate-800 px-3.5 flex items-center justify-between select-none">
        <div className="flex items-center space-x-2">
          {/* Language pill */}
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            {language}
          </span>
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">
            Press <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px]">⌘</kbd> + <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px]">Enter</kbd> to execute
          </span>
        </div>

        {/* Toolbar actions */}
        <div className="flex items-center space-x-1.5">
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              aria-label="Reset code to starter template"
              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              title="Reset to latest starter code"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? 'Code copied' : 'Copy code'}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            title="Copy Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {usePlainEditor && (
            <button
              type="button"
              onClick={() => {
                setUsePlainEditor(false);
                setIsEditorReady(false);
                setEditorRetryKey((k) => k + 1);
              }}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition hidden sm:inline-flex items-center space-x-1"
              title="Switch back to Monaco Editor"
            >
              <Code2 className="w-3 h-3 text-indigo-400" />
              <span>Monaco</span>
            </button>
          )}

          {/* Run / Execute button */}
          {onRun && (
            <button
              onClick={onRun}
              disabled={isRunning || isVerifying}
              className="px-3 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-medium flex items-center space-x-1.5 transition disabled:opacity-50"
            >
              <Play className="w-3 h-3 text-cyan-400 fill-cyan-400" />
              <span>{isRunning ? 'Running...' : 'Run'}</span>
            </button>
          )}

          {/* Submit & Next Lesson Button when passed */}
          {isReadyToSubmit && onSubmitAndProceed ? (
            <button
              onClick={onSubmitAndProceed}
              className="px-3.5 py-1 rounded-md bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 hover:from-emerald-400 hover:to-teal-400 text-white shadow-lg shadow-emerald-500/30 text-xs font-bold flex items-center space-x-1.5 transition-all transform hover:scale-[1.03] active:scale-[0.98] animate-pulse"
              title="Submit your answer and advance to the next part"
            >
              <span>{submitLabel || 'Submit & Next Lesson'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </button>
          ) : (
            /* Verify Solution / Run Tests Button */
            hasTests && onVerify && (
              <button
                onClick={onVerify}
                disabled={isRunning || isVerifying}
                className="px-3 py-1 rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-500/20 text-xs font-semibold flex items-center space-x-1.5 transition disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                <span>{isVerifying ? 'Testing...' : 'Check Solution'}</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex-1 w-full relative min-h-[280px]">
        {usePlainEditor ? (
          <textarea
            value={code}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                triggerShortcutAction();
              } else if (e.key === 'Tab') {
                e.preventDefault();
                const start = e.currentTarget.selectionStart;
                const end = e.currentTarget.selectionEnd;
                const next = code.slice(0, start) + '  ' + code.slice(end);
                onChange(next);
                requestAnimationFrame(() => {
                  e.currentTarget.selectionStart = e.currentTarget.selectionEnd = start + 2;
                });
              }
            }}
            spellCheck={false}
            aria-label={`${language} code editor`}
            className="w-full h-full min-h-[280px] p-4 bg-[#1e1e1e] text-slate-100 font-mono text-[13px] leading-relaxed resize-none focus:outline-none"
          />
        ) : (
          <Editor
            key={editorRetryKey}
            height="100%"
            language={monacoLanguage}
            value={code}
            onChange={(val) => onChange(val || '')}
            onMount={handleEditorDidMount}
            theme="vs-dark"
            options={{
              automaticLayout: true
            }}
            loading={
              <div className="flex flex-col items-center justify-center h-full p-6 bg-[#1e1e1e] space-y-4">
                <div className="w-full max-w-md space-y-2.5 animate-pulse">
                  <div className="h-3 w-2/5 rounded bg-slate-800" />
                  <div className="h-3 w-4/5 rounded bg-slate-800/80" />
                  <div className="h-3 w-3/5 rounded bg-slate-800/60" />
                  <div className="h-3 w-2/3 rounded bg-slate-800/50" />
                </div>
                <p className="text-xs text-slate-400 font-mono">
                  Initializing {language} code editor...
                </p>
                {isSlowLoad && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setUsePlainEditor(true)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                    >
                      Use Instant Text Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSlowLoad(false);
                        setEditorRetryKey((k) => k + 1);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center space-x-1 transition"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Retry</span>
                    </button>
                  </div>
                )}
              </div>
            }
          />
        )}
      </div>
    </div>
  );
};
