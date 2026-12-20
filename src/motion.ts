import { observeEntries } from "./exhibit";
import { useEffect, useRef, useLayoutEffect } from "react";
import type { Artifact } from "./catalog";

const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Keep server-rendered text legible and animate only the first entry into view.
export function useExhibition(path: string, search: string) {
  useEffect(observeEntries, [path, search]);
}
// Measure only retained elements when filters change. Load Framer on gallery routes.
export function useReorder(items: Artifact[]) {
  const grid = useRef<HTMLDivElement>(null);
  const last = useRef(new Map<Element, number[]>());
  useLayoutEffect(() => {
    if (quiet()) return;
    let live = true;
    const next = new Map<Element, number[]>();
    const moves: Array<[Element, number, number]> = [];
    for (const el of grid.current!.children) {
      const { offsetLeft: x, offsetTop: y } = el as HTMLElement;
      const prev = last.current.get(el);
      if (prev && (prev[0] !== x || prev[1] !== y))
        moves.push([el, prev[0] - x, prev[1] - y]);
      next.set(el, [x, y]);
    }
    last.current = next;
    import("framer-motion")
      .then(({ animate }) => {
        if (!live || quiet()) return;
        for (const [el, x, y] of moves)
          animate(
            el,
            { transform: [`translate(${x}px,${y}px)`, "none"] },
            { duration: 0.28, ease: "easeOut" },
          );
      })
      .catch(() => {
        /* Filtering remains usable if the optional motion chunk is unavailable. */
      });
    return () => {
      live = false;
    };
  }, [items]);
  return grid;
}
