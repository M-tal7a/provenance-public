import { StaticRouter } from "react-router-dom";
import { renderToString } from "react-dom/server";
import { App, Boundary } from "./App";
export function render(path: string) {
  return renderToString(
    <Boundary>
      <StaticRouter basename={import.meta.env.BASE_URL} location={import.meta.env.BASE_URL.replace(/\/$/, "") + path}>
        <App />
      </StaticRouter>
    </Boundary>,
  );
}
