
import React from 'react';
import { X, Share2, Download, Zap, BookOpen, Users, Star } from 'lucide-react';
import { Button } from './Button';

interface Props {
  onClose: () => void;
  username: string;
}

export const YearInReview: React.FC<Props> = ({ onClose, username }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl animate-fade-in p-4">
      <div className="relative w-full max-w-lg bg-gradient-to-br from-[#1a1a1a] to-[#000] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Confetti / Decor */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-[#0052FF] opacity-20 blur-[80px] rounded-full"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-[#00FF85] opacity-20 blur-[80px] rounded-full"></div>
        </div>

        <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white z-20">
            <X size={24} />
        </button>

        <div className="p-8 flex-1 overflow-y-auto text-center relative z-10">
            <div className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-white mb-6 uppercase tracking-widest">
                2025-2026 Transcript
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-2">Year in Review</h2>
            <p className="text-white/60 mb-8">You've left a legacy, {username}.</p>

            {/* Main Stats Card */}
            <div className="bg-gradient-to-br from-[#0052FF] to-[#0040CC] rounded-2xl p-8 mb-6 text-white shadow-xl transform hover:scale-105 transition-transform duration-300">
                <div className="flex justify-center mb-4">
                    <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm">
                        <Zap size={40} fill="currentColor" />
                    </div>
                </div>
                <div className="text-5xl font-black mb-2">1,240</div>
                <div className="text-lg font-medium text-white/80">Karma Points Earned</div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center">
                    <Users className="text-[#00FF85] mb-2" size={24} />
                    <div className="text-2xl font-bold text-white">42</div>
                    <div className="text-xs text-white/50">Students Helped</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center">
                    <BookOpen className="text-[#FF8A00] mb-2" size={24} />
                    <div className="text-2xl font-bold text-white">180</div>
                    <div className="text-xs text-white/50">Pages Read</div>
                </div>
            </div>

            {/* Superpower */}
            <div className="mb-8">
                <h3 className="text-sm font-bold text-white/40 uppercase mb-4 tracking-wider">Your Superpower</h3>
                <div className="border-2 border-[#FFD700] bg-[#FFD700]/10 rounded-xl p-6 relative">
                    <Star className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#FFD700] fill-[#FFD700]" size={32} />
                    <h4 className="text-2xl font-bold text-[#FFD700] mb-2">The Note Ninja</h4>
                    <p className="text-sm text-[#FFD700]/80">Your uploads are consistently rated 5-stars for clarity and speed.</p>
                </div>
            </div>

            <div className="flex gap-3">
                <Button className="flex-1 bg-white text-black hover:bg-gray-200">
                    <Share2 size={18} className="mr-2" /> Share
                </Button>
                <Button variant="outline" className="flex-1 border-white/20 text-white hover:bg-white/10">
                    <Download size={18} className="mr-2" /> Save PDF
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
};
