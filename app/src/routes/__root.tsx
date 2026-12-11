import { createRootRoute, Outlet } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";

export const Route = createRootRoute({ component: RootLayout });

function RootLayout() {
  return (
    <div className="flex h-dvh flex-col">
      <main className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
        <Outlet />
      </main>
      <Nav className="desktop:order-first" />
    </div>
  );
}
