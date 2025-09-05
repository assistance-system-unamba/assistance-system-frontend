'use client';
import React from 'react';
import { cn } from '../utils/cn';


type Props = React.InputHTMLAttributes<HTMLInputElement>;

export default function Input({ className, ...rest }: Props) {
  return (
    <input
      className={cn(
        'w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl',
        'text-gray-700 placeholder-gray-400 focus:outline-none focus:border-blue-600',
        'hover:border-gray-300 transition-all duration-200 bg-white shadow-sm',
        className
      )}
      {...rest}
    />
  );
}
