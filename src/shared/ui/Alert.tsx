'use client';
import React from 'react';
import { cn } from '../utils/cn';

export default function Alert({ children, className }: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div className={cn('rounded-xl border px-4 py-3', className)}>
      {children}
    </div>
  );
}
