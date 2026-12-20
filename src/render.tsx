import { StaticRouter } from "react-router-dom";
import { renderToString } from "react-dom/server";
import { App, Boundary } from "./App";
export function render(path: string) {
  return renderToString(
    <Boundary>
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    </Boundary>,
  );
}
