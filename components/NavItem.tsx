import React from 'react';

interface NavItemProps {
    icon: React.ReactNode;
    label: string;
    active?: boolean;
    onClick: () => void;
    badge?: string | number;
}

export const NavItem = React.memo(({ icon, label, active, onClick, badge }: NavItemProps) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${active ? 'bg-[#0052FF] text-white shadow-lg shadow-blue-500/30 dark:shadow-[0_0_20px_rgba(0,82,255,0.3)]' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'}`}
    >
        <div className="flex items-center gap-3">
            {icon}
            <span className="font-medium">{label}</span>
        </div>
        {badge && (
            <span className="bg-[#FF8A00] text-white text-xs font-bold px-2 py-0.5 rounded-full">{badge}</span>
        )}
    </button>
));

NavItem.displayName = 'NavItem';
