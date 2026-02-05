import { Loader2 } from 'lucide-react';
import React, { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', isLoading, children, className = '', disabled, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed relative overflow-hidden group';

    const variants = {
      primary: 'bg-gradient-to-r from-[#0052FF] to-[#0040CC] text-white hover:from-[#0040CC] hover:to-[#0030AA] focus:ring-[#0052FF] shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-105 disabled:from-gray-300 disabled:to-gray-400 disabled:text-gray-500 disabled:shadow-none dark:disabled:from-white/10 dark:disabled:to-white/10 dark:disabled:text-gray-500',
      secondary: 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-white/20 focus:ring-gray-400 hover:scale-105',
      outline: 'border-2 border-gray-200 dark:border-white/20 text-gray-700 dark:text-gray-300 hover:border-[#0052FF] hover:text-[#0052FF] dark:hover:border-[#0052FF] dark:hover:text-[#0052FF] focus:ring-[#0052FF] hover:bg-[#0052FF]/5',
      ghost: 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 focus:ring-gray-400 hover:scale-105',
      danger: 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-500 shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 hover:scale-105'
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-3 text-base'
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        disabled={disabled || isLoading}
        {...props}
      >
        {/* Ripple Effect Background */}
        <span className="absolute inset-0 bg-white/20 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></span>

        {/* Content */}
        <span className="relative z-10 flex items-center gap-2">
          {isLoading && <Loader2 size={16} className="animate-spin" />}
          {children}
        </span>
      </button>
    );
  }
);

Button.displayName = 'Button';