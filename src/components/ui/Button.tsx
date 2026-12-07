import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidthMobile?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidthMobile = true,
  children,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-bold rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const responsiveWidth = fullWidthMobile ? 'w-full sm:w-auto md:w-auto' : '';

  const variantStyles = {
    primary: 'bg-heritage-forest hover:bg-heritage-forest-hover text-heritage-cream shadow-md',
    secondary: 'bg-heritage-amber hover:bg-heritage-amber-glow text-heritage-wood shadow-md',
    outline: 'bg-transparent border border-heritage-border text-heritage-cream hover:border-heritage-amber hover:bg-heritage-card',
    danger: 'bg-red-900/30 border border-red-700/50 text-red-300 hover:bg-red-900/50'
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-xs sm:text-sm',
    lg: 'px-5 sm:px-6 py-3 sm:py-3.5 text-sm sm:text-base'
  };

  return (
    <button
      className={`${baseStyles} ${responsiveWidth} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
