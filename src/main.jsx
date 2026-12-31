import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import "./styles/theme-dark.css";
import {
  applyMotion,
  applyTheme,
  readMotion,
  readTheme,
} from "./hooks/useTheme";

// Set the saved theme and motion choice before the first paint so the page
// never flashes.
applyTheme(readTheme());
applyMotion(readMotion());

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
