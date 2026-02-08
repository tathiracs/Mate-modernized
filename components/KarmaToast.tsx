import { Zap } from 'lucide-react';
import React from 'react';

interface KarmaToastProps {
    notifications: { id: number; text: string; points: number }[];
}

export const KarmaToast = React.memo(({ notifications }: KarmaToastProps) => {
    if (notifications.length === 0) return null;

    return (
        <div className="fixed bottom-6 right-6 z-50 space-y-3 pointer-events-none">
            {notifications.map((notif, index) => (
                <div
                    key={notif.id}
                    className="pointer-events-auto animate-slide-left"
                    style={{ animationDelay: `${index * 0.1}s` }}
                >
                    <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl p-4 min-w-[280px] backdrop-blur-custom relative overflow-hidden">
                        {/* Animated Background */}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#00FF85]/10 to-[#0052FF]/10 animate-pulse"></div>

                        <div className="relative z-10 flex items-center gap-3">
                            {/* Icon */}
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00FF85] to-[#00CC6A] flex items-center justify-center animate-bounce-subtle">
                                <Zap size={20} className="text-white" fill="white" />
                            </div>

                            {/* Content */}
                            <div className="flex-1">
                                <div className="font-bold text-gray-900 dark:text-white text-sm">
                                    {notif.text}
                                </div>
                                <div className="text-[#00FF85] font-bold text-lg flex items-center gap-1">
                                    <Zap size={14} className="text-yellow-400" fill="currentColor" />
                                    +{notif.points} Spark Points
                                </div>
                            </div>

                            {/* Progress Ring */}
                            <div className="relative w-8 h-8">
                                <svg className="w-8 h-8 transform -rotate-90">
                                    <circle
                                        cx="16"
                                        cy="16"
                                        r="14"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        fill="none"
                                        className="text-gray-200 dark:text-white/10"
                                    />
                                    <circle
                                        cx="16"
                                        cy="16"
                                        r="14"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        fill="none"
                                        strokeDasharray="88"
                                        strokeDashoffset="0"
                                        className="text-[#00FF85] transition-all duration-[3000ms] ease-linear"
                                        style={{
                                            strokeDashoffset: 88,
                                            animation: 'countdown 3s linear forwards'
                                        }}
                                    />
                                </svg>
                            </div>
                        </div>

                        {/* Shine Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 animate-shimmer pointer-events-none"></div>
                    </div>
                </div>
            ))}
        </div>
    );
});

KarmaToast.displayName = 'KarmaToast';

// Add countdown animation to CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes countdown {
    from {
      stroke-dashoffset: 0;
    }
    to {
      stroke-dashoffset: 88;
    }
  }
  
  @keyframes shimmer {
    0% {
      transform: translateX(-100%) skewX(-12deg);
    }
    100% {
      transform: translateX(200%) skewX(-12deg);
    }
  }
  
  .animate-shimmer {
    animation: shimmer 2s infinite;
  }
`;
document.head.appendChild(style);
