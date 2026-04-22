'use client';

import { useState, useRef, useEffect } from 'react';

interface AdvancedSectionProps {
  children: React.ReactNode;
}

export default function AdvancedSection({ children }: AdvancedSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(contentRef.current.scrollHeight);
    }
  }, [isOpen, children]);

  return (
    <div className="w-full max-w-md mx-auto border border-grass-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-grass-50/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-grass-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v18m-6-6 6 6 6-6" />
            <path d="M17 8c0-3-2.5-5-5-5S7 5 7 8c0 2 1.5 3.5 3 4.5V14h4v-1.5c1.5-1 3-2.5 3-4.5z" />
          </svg>
          <span className="text-sm font-semibold text-grass-700">Advanced Lawn Care</span>
        </div>
        <svg
          className={`w-4 h-4 text-grass-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div
        className="transition-all duration-500 ease-in-out overflow-hidden"
        style={{ maxHeight: isOpen ? height + 32 : 0 }}
      >
        <div ref={contentRef} className="px-4 pb-4 pt-2 border-t border-grass-100">
          {children}
        </div>
      </div>
    </div>
  );
}
