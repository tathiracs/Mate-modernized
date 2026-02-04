import { Loader2 } from 'lucide-react';
import React from 'react';

export const LoadingSpinner = () => (
    <div className="flex items-center justify-center p-12">
        <div className="relative">
            <div className="w-16 h-16 border-4 border-gray-200 dark:border-white/10 border-t-[#0052FF] rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="text-[#0052FF] animate-pulse" size={24} />
            </div>
        </div>
    </div>
);

export const SkeletonCard = () => (
    <div className="bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/5 p-5 animate-pulse">
        <div className="flex items-start justify-between mb-3">
            <div className="flex-1 space-y-3">
                <div className="h-6 bg-gray-200 dark:bg-white/10 rounded-lg w-3/4"></div>
                <div className="flex gap-2">
                    <div className="h-6 bg-gray-200 dark:bg-white/10 rounded-lg w-20"></div>
                    <div className="h-6 bg-gray-200 dark:bg-white/10 rounded-lg w-16"></div>
                </div>
            </div>
            <div className="w-8 h-8 bg-gray-200 dark:bg-white/10 rounded-lg"></div>
        </div>
        <div className="space-y-2 mb-4">
            <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-full"></div>
            <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-2/3"></div>
        </div>
        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100 dark:border-white/5">
            <div className="w-8 h-8 bg-gray-200 dark:bg-white/10 rounded-full"></div>
            <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-24"></div>
                <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-32"></div>
            </div>
        </div>
        <div className="flex justify-between">
            <div className="flex gap-4">
                <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-12"></div>
                <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-12"></div>
            </div>
            <div className="h-8 bg-gray-200 dark:bg-white/10 rounded-lg w-16"></div>
        </div>
    </div>
);

interface EmptyStateProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    action?: {
        label: string;
        onClick: () => void;
    };
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
    <div className="flex flex-col items-center justify-center p-12 text-center animate-scale-in">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#0052FF]/10 to-[#00FF85]/10 flex items-center justify-center mb-6 animate-float">
            <div className="text-gray-400 dark:text-gray-500">
                {icon}
            </div>
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6">{description}</p>
        {action && (
            <button
                onClick={action.onClick}
                className="px-6 py-3 bg-[#0052FF] text-white rounded-xl font-medium hover:bg-[#0040CC] transition-all hover:scale-105 shadow-lg shadow-blue-500/20"
            >
                {action.label}
            </button>
        )}
    </div>
);

export const SuccessAnimation = ({ message }: { message: string }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
        <div className="bg-white dark:bg-[#111] rounded-3xl p-8 shadow-2xl animate-scale-in max-w-sm">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#00FF85] to-[#00CC6A] flex items-center justify-center animate-bounce-subtle">
                <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
            </div>
            <p className="text-center text-lg font-bold text-gray-900 dark:text-white">{message}</p>
        </div>
    </div>
);

export const ProgressBar = ({ progress }: { progress: number }) => (
    <div className="w-full h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
        <div
            className="h-full bg-gradient-to-r from-[#0052FF] to-[#00FF85] transition-all duration-500 ease-out relative"
            style={{ width: `${progress}%` }}
        >
            <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
        </div>
    </div>
);

export const Badge = ({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'success' | 'warning' | 'error' }) => {
    const variants = {
        default: 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300',
        success: 'bg-[#00FF85]/10 text-[#00CC6A] dark:text-[#00FF85]',
        warning: 'bg-[#FF8A00]/10 text-[#FF8A00]',
        error: 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400'
    };

    return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${variants[variant]} transition-all hover:scale-105`}>
            {children}
        </span>
    );
};

export const Tooltip = ({ children, text }: { children: React.ReactNode; text: string }) => (
    <div className="relative group inline-block">
        {children}
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
            {text}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900 dark:border-t-gray-800"></div>
        </div>
    </div>
);
