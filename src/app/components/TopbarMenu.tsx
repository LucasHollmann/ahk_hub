"use client";

import { useState } from "react";

export type TopbarMenuItem = {
  label: string;
  title?: string;
  onClick: () => void;
};

type Props = {
  label: string;
  items: TopbarMenuItem[];
};

export default function TopbarMenu({ label, items }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative h-full inline-block">
      <button
        type="button"
        className="button-topbar h-full flex items-center gap-1"
        onClick={() => setIsOpen((v) => !v)}
      >
        {label}
        <svg viewBox="0 0 16 16" className="w-3 h-3 opacity-60 shrink-0" fill="none" stroke="currentColor">
          <path d="M4 6l4 4 4-4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onMouseDown={() => setIsOpen(false)} />
          <div className="absolute left-0 top-full z-50 min-w-[220px] bg-menu-dark rounded-lg shadow-lg flex flex-col p-1 border border-white/10">
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                title={item.title}
                className="text-left px-3 py-2 rounded-md text-sm hover:bg-white/10 cursor-pointer whitespace-nowrap"
                onClick={() => {
                  setIsOpen(false);
                  item.onClick();
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
