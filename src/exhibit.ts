export function observeEntries() {
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !("IntersectionObserver" in window)
  )
    return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add("entered");
          observer.unobserve(entry.target);
        }
    },
    { threshold: 0 },
  );
  document
    .querySelectorAll(
      "main :is(.tile,.story,.sectionHead,.entry,.eraFeature,.craft,.river,.numbers,.chapter,.history,.context)",
    )
    .forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}

export function bindHeader() {
  const header = document.querySelector("header")!;
  const menu = header.querySelector("button")!;
  const controller = new AbortController();
  const { signal } = controller;
  function open(value: boolean) {
    header.classList.toggle("expanded", value);
    menu.setAttribute("aria-expanded", String(value));
    menu.setAttribute(
      "aria-label",
      value ? "Close navigation" : "Open navigation",
    );
  }
  const shade = () => header.classList.toggle("solid", scrollY > 40);
  open(false);
  shade();
  window.addEventListener("scroll", shade, { passive: true, signal });
  menu.addEventListener(
    "click",
    () => open(!header.classList.contains("expanded")),
    { signal },
  );
  header.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && header.classList.contains("expanded")) {
        open(false);
        menu.focus();
      }
    },
    { signal },
  );
  header.addEventListener(
    "focusout",
    (event) => {
      if (!header.contains(event.relatedTarget as Node)) open(false);
    },
    { signal },
  );
  header
    .querySelectorAll("a")
    .forEach((link) =>
      link.addEventListener("click", () => open(false), { signal }),
    );
  matchMedia("(min-width:990px)").addEventListener(
    "change",
    () => open(false),
    { signal },
  );
  return () => controller.abort();
}

type Slide = { title: string; caption: string; image: string; url: string };
export function bindHero() {
  const hero = document.querySelector<HTMLElement>(".hero")!;
  const slides: Slide[] = JSON.parse(hero.dataset.slides!);
  const art = hero.querySelector(".heroArt")!;
  const link = hero.querySelector<HTMLAnchorElement>(".spot a")!;
  const counter = hero.querySelector(".counter")!;
  let index = 0,
    request = 0;
  const controller = new AbortController();
  async function change(direction: number) {
    const token = ++request;
    const next = (index + direction + slides.length) % slides.length;
    const slide = slides[next];
    const picture = document.createElement("picture");
    const image = new Image();
    image.alt = slide.title;
    picture.append(image);
    picture.className = "current";
    if (next === 0) {
      const source = document.createElement("source");
      source.media = "(max-width:799px)";
      source.srcset = import.meta.env.BASE_URL + "portrait.webp";
      picture.prepend(source);
    }
    image.src = slide.image;
    try {
      await image.decode();
    } catch {
      picture.querySelector("source")?.remove();
      image.src = slide.image.replace("-large.webp", ".webp");
      try {
        await image.decode();
      } catch {
        return;
      }
    }
    if (token !== request || controller.signal.aborted) return;
    index = next;
    art.querySelector(".previous")?.remove();
    const previous = art.querySelector(".current")!;
    previous.className = "previous";
    previous.setAttribute("aria-hidden", "true");
    art.append(picture);
    const legend = link.firstElementChild!.cloneNode(true) as HTMLElement;
    legend.querySelector("span")!.textContent = slide.title;
    legend.querySelector("small")!.textContent = slide.caption;
    link.href = slide.url;
    link.replaceChildren(legend);
    counter.querySelector("span")!.textContent = String(next + 1).padStart(
      2,
      "0",
    );
    counter.setAttribute(
      "aria-label",
      `Object ${next + 1} of ${slides.length}`,
    );
    counter.querySelector("b")!.style.transform =
      `scaleX(${(next + 1) / slides.length})`;
  }
  hero
    .querySelectorAll<HTMLButtonElement>("[data-direction]")
    .forEach((button) =>
      button.addEventListener(
        "click",
        () => change(Number(button.dataset.direction)),
        { signal: controller.signal },
      ),
    );
  return () => controller.abort();
}
