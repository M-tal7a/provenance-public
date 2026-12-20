import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/dm-sans/latin-400.css";
import "./style.css";
import "./exhibition.css";
import { bindHeader, bindHero, observeEntries } from "./exhibit";

// The pre-rendered landing page needs only native controls and ordinary links.
// Dev, interactive routes and client-side navigation still use the React app.
if (
  location.pathname === import.meta.env.BASE_URL &&
  document.querySelector("#root[data-route=''] .hero")
) {
  bindHeader();
  bindHero();
  observeEntries();
  if (!location.hash)
    document.querySelector("main")?.focus({ preventScroll: true });
  document.addEventListener(
    "error",
    (event) => {
      const img = event.target;
      if (img instanceof HTMLImageElement && img.src.endsWith("-large.webp"))
        img.src = img.src.replace("-large.webp", ".webp");
    },
    true,
  );
} else void import("./client");
