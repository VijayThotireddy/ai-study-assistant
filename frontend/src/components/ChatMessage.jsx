import { useState } from "react";
import {
  Sparkles,
  User,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from "lucide-react";

import ReactMarkdown from "react-markdown";

export default function ChatMessage({ message }) {
  const [showSources, setShowSources] = useState(false);

  return (
    <div className="space-y-6 mb-8">

      <div className="flex justify-end gap-3">
        <div className="bg-indigo-600 rounded-2xl
          rounded-tr-sm px-5 py-3 max-w-[85%]">

          <p className="whitespace-pre-wrap break-words">
            {message.question}
          </p>
        </div>

        <div className="bg-slate-800 rounded-xl
          w-9 h-9 flex items-center
          justify-center shrink-0">

          <User size={18} />
        </div>
      </div>

      <div className="flex items-start gap-3">
        <div className="bg-indigo-500/20 text-indigo-400
          rounded-xl w-9 h-9 flex items-center
          justify-center shrink-0">

          <Sparkles size={18} />
        </div>

        <div className="bg-slate-900 border
          border-slate-800 rounded-2xl rounded-tl-sm
          p-5 min-w-0 max-w-[90%]">

          <p className="text-sm font-semibold
            text-indigo-400 mb-3">
            StudyAI Assistant
          </p>

          <div className="markdown text-sm
            leading-relaxed break-words">

            <ReactMarkdown>
              {message.answer}
            </ReactMarkdown>
          </div>

          {message.sources?.length > 0 && (
            <div className="border-t border-slate-800
              pt-3 mt-4">

              <button
                onClick={() => setShowSources(!showSources)}
                aria-expanded={showSources}
                className="flex items-center gap-2
                  text-sm text-indigo-400"
              >
                <BookOpen size={16} />

                View Source Chunks ({message.sources.length})

                {showSources ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </button>

              {showSources && (
                <div className="space-y-3 mt-4">
                  {message.sources.map((source, i) => (
                    <div
                      key={i}
                      className="bg-slate-950 border
                        border-slate-800 rounded-xl p-4"
                    >
                      <p className="text-xs font-semibold
                        text-emerald-400 mb-2">

                        Page {source.page_number}
                      </p>

                    <p className="source-text text-sm text-slate-400">

                        {source.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <p className="text-xs text-slate-500 mt-3">
            {new Date(message.created_at).toLocaleTimeString()}
          </p>
        </div>
      </div>
    </div>
  );
}