"use client";

import type { DemoConfig } from "@/data/types";

type DemoTabsProps = {
  demos: DemoConfig[];
  activeDemoId: string;
  onSelect: (demoId: string) => void;
};

export function DemoTabs({ demos, activeDemoId, onSelect }: DemoTabsProps) {
  return (
    <nav className="flex gap-2 border-b border-slate-200 bg-white px-4 pt-3 sm:px-6">
      {demos.map((demo) => {
        const isActive = demo.id === activeDemoId;
        return (
          <button
            key={demo.id}
            type="button"
            onClick={() => onSelect(demo.id)}
            aria-pressed={isActive}
            className={`rounded-t-lg border border-b-0 px-4 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "border-slate-200 bg-slate-100 text-emerald-700"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {demo.tabLabel}
          </button>
        );
      })}
    </nav>
  );
}
