import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
}

export function Layout({ children, headerLeft, headerRight }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="w-full border-b border-border">
        <div className="mx-auto w-full max-w-[430px] px-4 h-14 flex items-center justify-between">
          <div className="w-10 flex justify-start">{headerLeft}</div>
          <h1 className="text-xl font-bold tracking-tight">Snaxus</h1>
          <div className="w-10 flex justify-end">{headerRight}</div>
        </div>
      </header>
      <main className="flex-1 flex flex-col mx-auto w-full max-w-[430px] px-4 py-6">
        {children}
      </main>
    </div>
  );
}
