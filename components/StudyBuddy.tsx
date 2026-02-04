import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Bot, User as UserIcon, Loader2 } from 'lucide-react';
import { createStudySession } from '../services/geminiService';
import { ChatMessage } from '../types';

interface StudyBuddyProps {
  content: string;
  documentTitle: string;
  onClose: () => void;
}

export const StudyBuddy: React.FC<StudyBuddyProps> = ({ content, documentTitle, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Hi! I'm your AI Study Buddy. I've read **${documentTitle}**. Ask me to summarize it, quiz you, or explain a confusing formula!`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Initialize chat session ref to persist across renders
  const chatSessionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize session only once
    if (!chatSessionRef.current) {
      chatSessionRef.current = createStudySession(content);
    }
    scrollToBottom();
  }, [content]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!input.trim() || !chatSessionRef.current) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const resultStream = await chatSessionRef.current.sendMessageStream({
        message: userMsg.text
      });

      let fullResponse = "";
      const botMsgId = (Date.now() + 1).toString();
      
      // Add placeholder bot message
      setMessages(prev => [...prev, {
        id: botMsgId,
        role: 'model',
        text: '',
        timestamp: new Date()
      }]);

      for await (const chunk of resultStream) {
        const chunkText = chunk.text;
        fullResponse += chunkText;
        
        setMessages(prev => prev.map(msg => 
          msg.id === botMsgId ? { ...msg, text: fullResponse } : msg
        ));
      }
    } catch (error) {
      console.error("Chat error", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "I'm having trouble connecting to my brain right now. Please try again.",
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#0A0A0A] border-l border-gray-200 dark:border-white/10 shadow-2xl w-full md:w-[400px]">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-white/10 flex justify-between items-center bg-gradient-to-r from-[#0052FF]/5 to-transparent dark:from-[#0052FF]/10">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#0052FF] dark:text-[#00FF85]" />
          <h3 className="font-bold text-lg text-gray-900 dark:text-white">Study Buddy</h3>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-900 dark:hover:text-white">✕</button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 
              ${msg.role === 'model' ? 'bg-[#0052FF] text-white' : 'bg-gray-200 dark:bg-[#222] text-gray-500 dark:text-gray-300'}`}>
              {msg.role === 'model' ? <Bot size={16} /> : <UserIcon size={16} />}
            </div>
            
            <div className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed
              ${msg.role === 'user' 
                ? 'bg-gray-100 dark:bg-[#222] text-gray-800 dark:text-white' 
                : 'bg-gradient-to-br from-[#0052FF]/10 to-[#0052FF]/5 border border-[#0052FF]/10 dark:from-[#0052FF]/20 dark:to-[#0052FF]/5 dark:border-[#0052FF]/20 text-gray-800 dark:text-[#E0E0E0]'
              }`}>
              {/* Simple Markdown rendering for bolding */}
              {msg.text.split('**').map((part, i) => 
                i % 2 === 1 ? <strong key={i} className="text-[#0052FF] dark:text-[#00FF85]">{part}</strong> : part
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex items-center gap-2 text-gray-500 text-sm ml-11">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Thinking...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#0A0A0A]">
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question..."
            className="w-full bg-gray-100 dark:bg-[#151515] text-gray-900 dark:text-white rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:ring-1 focus:ring-[#0052FF] resize-none h-12 custom-scrollbar placeholder-gray-500"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 top-2 p-1.5 bg-[#0052FF] text-white rounded-lg hover:bg-[#0040CC] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {['Summarize this', 'Quiz me', 'Key terms'].map(suggestion => (
            <button
              key={suggestion}
              onClick={() => setInput(suggestion)}
              className="whitespace-nowrap px-3 py-1 rounded-full bg-gray-100 dark:bg-[#1A1A1A] border border-gray-200 dark:border-white/5 text-xs text-gray-500 dark:text-gray-400 hover:text-[#0052FF] dark:hover:text-[#00FF85] hover:border-[#0052FF]/30 dark:hover:border-[#00FF85]/30 transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};