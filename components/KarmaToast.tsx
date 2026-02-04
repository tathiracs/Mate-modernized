import { Zap } from 'lucide-react';
import React from 'react';
import { Notification } from '../utils/notificationUtils';

interface KarmaToastProps {
    notifications: Notification[];
}

export const KarmaToast = React.memo(({ notifications }: KarmaToastProps) => (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        {notifications.map(notif => (
            <div key={notif.id} className="animate-slide-up bg-white dark:bg-[#111] border border-[#00FF85]/30 text-gray-900 dark:text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 min-w-[250px] will-change-transform">
                <div className="w-8 h-8 rounded-full bg-[#00FF85]/20 flex items-center justify-center text-[#00CC6A] dark:text-[#00FF85]">
                    <Zap size={16} fill="currentColor" />
                </div>
                <div>
                    <div className="font-bold text-[#0052FF] dark:text-[#00FF85]">+{notif.points} Karma</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{notif.text}</div>
                </div>
            </div>
        ))}
    </div>
));

KarmaToast.displayName = 'KarmaToast';
