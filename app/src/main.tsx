import {
  createHashHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { StrictMode } from "react";
import { type Container, createRoot } from "react-dom/client";
import { routeTree } from "@/routeTree.gen";
import "./index.css";

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const router = createRouter({ routeTree, history: createHashHistory() });

createRoot(document.getElementById("root") as Container).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
