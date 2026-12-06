import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { mongory } from "mongory-js";
import { App } from "./App.js";
import "./styles/app.css";

declare global {
  interface Window {
    mongory?: typeof mongory;
  }
}

window.mongory = mongory;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
