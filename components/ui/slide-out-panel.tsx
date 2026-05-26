'use client';

import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

export function SlideOutPanel({
  isOpen,
  onClose,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex">
      <button
        type="button"
        aria-label="Close panel overlay"
        onClick={onClose}
        className="h-full flex-1 bg-black/40"
      />
      <div className="h-screen w-full max-w-[360px] border-l border-slate-200 bg-white shadow-xl sm:max-w-[400px]">
        <div className="flex items-center justify-end border-b border-slate-200 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="h-[calc(100%-49px)] overflow-y-auto p-6">{children}</div>
      </div>
    </div>,
    document.body
  );
}
