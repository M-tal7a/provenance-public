import { BrowserRouter } from "react-router-dom";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App, Boundary } from "./App";
const root = document.getElementById("root")!;
const site = (
  <Boundary>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </Boundary>
);
if (
  root.dataset.route === location.pathname.slice(import.meta.env.BASE_URL.length - 1).replace(/\/$/, "") &&
  !location.search
)
  hydrateRoot(root, site);
else createRoot(root).render(site);
