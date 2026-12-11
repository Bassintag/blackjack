import "@/main.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { StrategyGeneratorProvider } from "./contexts/StrategyGeneratorContext";
import { router } from "./router";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StrategyGeneratorProvider>
      <RouterProvider router={router} />
    </StrategyGeneratorProvider>
  </StrictMode>,
);
