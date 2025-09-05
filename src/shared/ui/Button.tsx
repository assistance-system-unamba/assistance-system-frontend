'use client';
import React from 'react';
import { cn } from '../utils/cn';


type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean;
};

export default function Button({ className, children, isLoading, disabled, ...rest }: Props) {
  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        'w-full text-white font-bold py-4 px-6 rounded-2xl transition-all duration-300',
        'transform hover:scale-[1.02] shadow-lg hover:shadow-xl relative overflow-hidden group',
        'bg-[#061233] hover:bg-[#0a1a4a] disabled:opacity-70 disabled:cursor-not-allowed',
        className
      )}
      {...rest}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
    </button>
  );
}
