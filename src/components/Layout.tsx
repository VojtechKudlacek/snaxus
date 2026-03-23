import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
}

export function Layout({ children, headerLeft, headerRight }: LayoutProps) {
  return (
    <div className="min-h-screen min-h-[100dvh] bg-[oklch(0.96_0_0)] text-foreground flex flex-col">
      <header className="w-full border-b border-border sticky top-0 z-40 bg-background/90 backdrop-blur-sm shadow-sm">
        <div className="mx-auto w-full max-w-[430px] px-4 h-14 flex items-center justify-between">
          <div className="w-10 flex justify-start">{headerLeft}</div>
          <h1 className="text-xl font-bold tracking-tight">Snaxus</h1>
          <div className="w-10 flex justify-end">{headerRight}</div>
        </div>
      </header>
      <main className="flex-1 flex flex-col mx-auto w-full max-w-[430px] px-4 py-6 bg-background shadow-[0_0_40px_0_oklch(0_0_0/0.06)]">
        {children}
      </main>
    </div>
  );
}
