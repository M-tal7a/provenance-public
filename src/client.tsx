import { BrowserRouter } from "react-router-dom";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App, Boundary } from "./App";
const root = document.getElementById("root")!;
const site = (
  <Boundary>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </Boundary>
);
if (
  root.dataset.route === location.pathname.replace(/\/$/, "") &&
  !location.search
)
  hydrateRoot(root, site);
else createRoot(root).render(site);
