
import React, { useState, useEffect, useRef } from 'react';
import { Send, User as UserIcon, MoreVertical, Phone, Video } from 'lucide-react';
import { User } from '../types';
import { Button } from './Button';

interface GroupChatProps {
  groupName: string;
  currentUser: User;
}

const MOCK_MESSAGES = [
  { id: '1', userId: 'u2', userName: 'Sarah Miller', text: 'Has anyone started the assignment for Week 5 yet?', timestamp: '10:30 AM', role: 'student' },
  { id: '2', userId: 'u3', userName: 'Dr. Chemistry', text: 'I uploaded some reference slides in the Materials tab.', timestamp: '10:32 AM', role: 'verified_student' },
  { id: '3', userId: 'u4', userName: 'EconBro', text: 'Thanks! Those slides are a lifesaver.', timestamp: '10:35 AM', role: 'student' },
];

export const GroupChat: React.FC<GroupChatProps> = ({ groupName, currentUser }) => {
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    
    const newMessage = {
      id: Date.now().toString(),
      userId: currentUser.id,
      userName: currentUser.name,
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      role: currentUser.role
    };

    setMessages([...messages, newMessage]);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-white/5 flex justify-between items-center bg-gray-50 dark:bg-[#151515]">
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white">Circle Chat</h3>
          <p className="text-xs text-gray-500">{groupName} • 14 members online</p>
        </div>
        <div className="flex gap-2 text-gray-400">
           <button className="p-2 hover:bg-gray-200 dark:hover:bg-white/10 rounded-full transition-colors"><Phone size={20} /></button>
           <button className="p-2 hover:bg-gray-200 dark:hover:bg-white/10 rounded-full transition-colors"><Video size={20} /></button>
           <button className="p-2 hover:bg-gray-200 dark:hover:bg-white/10 rounded-full transition-colors"><MoreVertical size={20} /></button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 dark:bg-[#0A0A0A]">
        <div className="text-center text-xs text-gray-400 my-4">Today</div>
        {messages.map((msg) => {
          const isMe = msg.userId === currentUser.id;
          return (
            <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
              {!isMe && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {msg.userName.charAt(0)}
                </div>
              )}
              <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                {!isMe && <span className="text-xs text-gray-500 ml-1 mb-1">{msg.userName}</span>}
                <div className={`px-4 py-2 rounded-2xl text-sm ${
                  isMe 
                    ? 'bg-[#0052FF] text-white rounded-tr-none' 
                    : 'bg-white dark:bg-[#1E1E1E] text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-white/5 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
                <span className="text-[10px] text-gray-400 mt-1 mx-1">{msg.timestamp}</span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white dark:bg-[#111] border-t border-gray-200 dark:border-white/5">
        <div className="relative flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message your circle..."
            className="flex-1 bg-gray-100 dark:bg-[#1A1A1A] text-gray-900 dark:text-white rounded-xl pl-4 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#0052FF] transition-all"
          />
          <Button onClick={handleSend} disabled={!input.trim()} className="rounded-xl px-4">
            <Send size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
};
