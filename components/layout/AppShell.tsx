import { BottomNav } from "./BottomNav";
import { FAB } from "./FAB";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="page-content">{children}</main>
      <FAB />
      <BottomNav />
    </>
  );
}
