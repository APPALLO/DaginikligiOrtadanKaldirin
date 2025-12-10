import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { ChatMessage } from '../types';
import { sendChatMessage } from '../services/geminiService';
import { Button } from './Button';

interface ChatWidgetProps {
  imageContext: string;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ imageContext }) => {
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [thinkingText, setThinkingText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, isSending]);

  // Cycle through thinking phrases while sending
  useEffect(() => {
    if (!isSending) return;
    
    const phrases = [
      "Analyzing the room details...",
      "Identifying decluttering opportunities...",
      "Checking storage best practices...",
      "Drafting personalized advice...",
      "Polishing the response..."
    ];
    
    let index = 0;
    setThinkingText(phrases[0]);
    
    const interval = setInterval(() => {
      index = (index + 1) % phrases.length;
      setThinkingText(phrases[index]);
    }, 2500);
    
    return () => clearInterval(interval);
  }, [isSending]);

  const handleSend = async () => {
    if (!input.trim() || isSending) return;

    const userMsg = input;
    setInput('');
    setIsSending(true);

    // Optimistic UI update
    const newHistory = [...history, { role: 'user' as const, text: userMsg }];
    setHistory(newHistory);

    try {
      const responseText = await sendChatMessage(history, userMsg, imageContext);
      setHistory([...newHistory, { role: 'model' as const, text: responseText }]);
    } catch (error) {
      console.error("Failed to send message", error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
      <div className="bg-primary/5 p-4 border-b border-primary/10 flex items-center gap-3">
        <div className="p-2 bg-white rounded-full shadow-sm text-primary">
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-800">Organizer Assistant</h3>
          <p className="text-xs text-slate-500">Ask me anything about this room</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {history.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 text-slate-400">
            <Sparkles className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-sm">I've studied your room. Ask me for specific advice, storage ideas, or where to start!</p>
          </div>
        )}
        
        {history.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-primary text-white'}`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
              msg.role === 'user' 
                ? 'bg-white text-slate-800 border border-slate-100 rounded-tr-none' 
                : 'bg-primary text-white rounded-tl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        
        {isSending && (
           <div className="flex gap-3 animate-fadeIn">
             <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white border border-slate-200 text-primary flex items-center justify-center shadow-sm">
               <Sparkles className="w-4 h-4 animate-pulse" />
             </div>
             <div className="bg-white border border-slate-100 text-slate-600 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex items-center gap-3">
               <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce delay-100"></div>
                  <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce delay-200"></div>
               </div>
               <span className="text-xs font-medium animate-pulse transition-all duration-300 min-w-[150px]">
                 {thinkingText}
               </span>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-100">
        <div className="flex gap-2 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ask a question..."
            disabled={isSending}
            className="flex-1 pl-4 pr-12 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all disabled:opacity-50 text-sm"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isSending}
            className="absolute right-2 top-1.5 p-1.5 bg-primary text-white rounded-lg hover:bg-teal-600 disabled:opacity-50 disabled:hover:bg-primary transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
