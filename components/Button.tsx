import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  children, 
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-[#0052FF] hover:bg-[#0040CC] text-white shadow-lg shadow-blue-500/30 dark:shadow-[0_0_15px_rgba(0,82,255,0.4)]",
    secondary: "bg-[#00FF85] hover:bg-[#00CC6A] text-black shadow-lg shadow-green-400/30 dark:shadow-[0_0_15px_rgba(0,255,133,0.3)]",
    accent: "bg-[#FF8A00] hover:bg-[#E67C00] text-white shadow-lg shadow-orange-500/30 dark:shadow-[0_0_15px_rgba(255,138,0,0.3)]",
    ghost: "bg-transparent hover:bg-gray-100 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white",
    outline: "border border-gray-200 dark:border-white/20 hover:border-[#0052FF] dark:hover:border-[#0052FF] text-gray-600 dark:text-gray-300 hover:text-[#0052FF] dark:hover:text-white hover:bg-[#0052FF]/5 dark:hover:bg-[#0052FF]/10"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-8 py-3.5 text-base",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};