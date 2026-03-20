import React from 'react';
import Markdown from 'react-markdown';
import { MapPin, Globe, Bot, User } from 'lucide-react';
import { Message } from '../types';

export function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-4 p-6 ${isUser ? 'bg-white' : 'bg-slate-50'}`}>
      <div className="flex-shrink-0 mt-1">
        {isUser ? (
          <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
            <User size={18} />
          </div>
        ) : (
          <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
            <Bot size={18} />
          </div>
        )}
      </div>
      <div className="flex-1 space-y-4 overflow-hidden">
        <div className="text-slate-800 leading-relaxed space-y-4">
          <Markdown
            components={{
              p: ({node, ...props}) => <p className="mb-4 last:mb-0" {...props} />,
              a: ({node, ...props}) => <a className="text-indigo-600 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
              ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-4 space-y-1" {...props} />,
              ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-4 space-y-1" {...props} />,
              li: ({node, ...props}) => <li {...props} />,
              h1: ({node, ...props}) => <h1 className="text-2xl font-bold mb-4 mt-6" {...props} />,
              h2: ({node, ...props}) => <h2 className="text-xl font-bold mb-3 mt-5" {...props} />,
              h3: ({node, ...props}) => <h3 className="text-lg font-bold mb-2 mt-4" {...props} />,
              strong: ({node, ...props}) => <strong className="font-semibold text-slate-900" {...props} />,
              code: ({node, inline, ...props}: any) =>
                inline ? (
                  <code className="bg-slate-100 text-pink-600 px-1.5 py-0.5 rounded text-sm font-mono" {...props} />
                ) : (
                  <pre className="bg-slate-800 text-slate-50 p-4 rounded-xl overflow-x-auto text-sm font-mono mb-4">
                    <code {...props} />
                  </pre>
                ),
            }}
          >
            {message.text}
          </Markdown>
        </div>

        {/* Grounding Chunks */}
        {message.groundingChunks && message.groundingChunks.length > 0 && (
          <div className="mt-4 space-y-2">
            <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Sources</h4>
            <div className="flex flex-wrap gap-2">
              {message.groundingChunks.map((chunk, idx) => {
                if (chunk.web) {
                  return (
                    <a
                      key={idx}
                      href={chunk.web.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors"
                    >
                      <Globe size={14} className="text-blue-500 flex-shrink-0" />
                      <span className="truncate max-w-[250px]">{chunk.web.title}</span>
                    </a>
                  );
                } else if (chunk.maps) {
                  return (
                    <div key={idx} className="flex flex-col gap-2 p-3 bg-white border border-slate-200 rounded-lg w-full max-w-sm">
                      <a
                        href={chunk.maps.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-900 hover:text-indigo-600 transition-colors"
                      >
                        <MapPin size={16} className="text-emerald-500 flex-shrink-0" />
                        <span className="line-clamp-2">{chunk.maps.title || 'View on Google Maps'}</span>
                      </a>
                      {chunk.maps.placeAnswerSources?.reviewSnippets?.length > 0 && (
                        <div className="text-xs text-slate-500 italic border-l-2 border-slate-200 pl-2">
                          "{chunk.maps.placeAnswerSources.reviewSnippets[0]}"
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
