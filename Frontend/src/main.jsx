import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./index.css";
import "./styles/charisma-font.css";

import App from "./App.jsx";

// =====================================================
// React
//
// App.jsx removes #initial-loader after the current
// lazy route is actually ready.
//
// We only prepare the document here.
// =====================================================

// Avoid browser restoring an old scroll position behind
// the initial loader.
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

window.scrollTo(0, 0);

createRoot(
  document.getElementById("root")
).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);