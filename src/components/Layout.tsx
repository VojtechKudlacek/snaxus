import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
}

export function Layout({ children, headerLeft, headerRight }: LayoutProps) {
  return (
    <div className="min-h-screen min-h-[100dvh] bg-neutral-900 text-white flex flex-col">
      <header className="w-full border-b border-white/10 sticky top-0 z-40 bg-neutral-900/90 backdrop-blur-sm">
        <div className="mx-auto w-full max-w-[430px] px-6 h-14 flex items-center justify-between">
          <div className="w-10 flex justify-start">{headerLeft}</div>
          <h1 className="text-base font-semibold tracking-widest uppercase text-white/60">
            Snaxus
          </h1>
          <div className="w-10 flex justify-end">{headerRight}</div>
        </div>
      </header>
      <main className="flex-1 flex flex-col mx-auto w-full max-w-[430px]">
        {children}
      </main>
    </div>
  );
}
