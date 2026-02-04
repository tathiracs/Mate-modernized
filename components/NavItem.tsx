import { LucideIcon } from 'lucide-react';
import React from 'react';

interface NavItemProps {
    icon: LucideIcon;
    label: string;
    active: boolean;
    onClick: () => void;
    badge?: number;
    isCollapsed?: boolean;
}

export const NavItem = React.memo(({ icon: Icon, label, active, onClick, badge, isCollapsed }: NavItemProps) => {
    return (
        <button
            onClick={onClick}
            className={`
                relative flex items-center gap-3 w-full px-4 py-3 rounded-xl font-medium transition-all group
                ${active
                    ? 'bg-gradient-to-r from-[#0052FF] to-[#0040CC] !text-white shadow-lg shadow-blue-500/30'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                }
                ${isCollapsed ? 'justify-center' : ''}
                hover:scale-105
            `}
        >
            {/* Hover Glow Effect - Behind everything */}
            {!active && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0052FF]/0 to-[#00FF85]/0 group-hover:from-[#0052FF]/10 group-hover:to-[#00FF85]/10 transition-all duration-300 pointer-events-none -z-10"></div>
            )}

            {/* Active Indicator */}
            {active && !isCollapsed && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full z-0"></div>
            )}

            {/* Content Container - Above background effects */}
            <div className={`relative z-10 flex items-center gap-3 w-full ${isCollapsed ? 'justify-center' : ''}`}>
                {/* Icon */}
                <Icon
                    size={20}
                    className={`transition-transform flex-shrink-0 ${active ? 'scale-110' : 'group-hover:scale-110'}`}
                />

                {/* Label - Always show when not collapsed */}
                {!isCollapsed && (
                    <span
                        className={`flex-1 text-left text-sm whitespace-nowrap overflow-hidden text-ellipsis ${active ? 'text-white' : ''}`}
                        style={active ? { color: '#ffffff !important' } as React.CSSProperties : undefined}
                    >
                        {label}
                    </span>
                )}

                {/* Badge */}
                {badge && badge > 0 && !isCollapsed && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center animate-bounce-subtle flex-shrink-0">
                        {badge > 99 ? '99+' : badge}
                    </span>
                )}
            </div>

            {/* Badge for collapsed state */}
            {badge && badge > 0 && isCollapsed && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center animate-bounce-subtle z-20">
                    {badge > 99 ? '99+' : badge}
                </span>
            )}
        </button>
    );
});

NavItem.displayName = 'NavItem';
