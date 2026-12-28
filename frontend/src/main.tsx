import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Élément racine #root absent du document HTML.");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
