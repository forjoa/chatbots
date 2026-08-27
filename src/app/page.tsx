"use client";

import { useState } from "react";
import { ChatWidget } from "@/components/ChatWidget";
import { ContextPanel } from "@/components/ContextPanel";
import { DemoTabs } from "@/components/DemoTabs";
import { demos } from "@/data/demos";

export default function Home() {
  const [activeDemoId, setActiveDemoId] = useState(demos[0].id);
  const activeDemo = demos.find((demo) => demo.id === activeDemoId) ?? demos[0];

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-slate-100">
      <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
        <h1 className="text-lg font-semibold text-slate-900">AI Receptionist — Demo Showcase</h1>
        <p className="text-sm text-slate-500">
          Chatbots de atención al cliente impulsados por IA
        </p>
      </header>

      <DemoTabs demos={demos} activeDemoId={activeDemoId} onSelect={setActiveDemoId} />

      <main className="flex flex-1 flex-col gap-4 p-4 lg:flex-row lg:gap-6 lg:p-6">
        <section className="flex w-full lg:w-[40%]">
          {/* Resetting via key gives each demo its own fresh conversation. */}
          <ChatWidget key={activeDemo.id} demo={activeDemo} />
        </section>
        <section className="flex w-full lg:w-[60%]">
          <ContextPanel demo={activeDemo} />
        </section>
      </main>
    </div>
  );
}
