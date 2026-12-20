import { bindHero, bindHeader } from "./exhibit";
import { Component, useRef, useState, useEffect, type ReactNode } from "react";
import {
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useExhibition, useReorder } from "./motion";
import {
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  ArrowUpRight,
  Menu,
  X,
  ZoomIn,
  ZoomOut,
  Search,
  ChevronDown,
  MapPin,
} from "lucide-react";

import {
  objects,
  photo,
  find,
  objectUrl,
  periods,
  inEra,
  chronology,
  unique,
  materials,
  atSite,
  stories,
  paths,
  type Artifact,
} from "./catalog";

const nav = [
  ["Collection", "/collection"],
  ["Journey through time", "/time"],
  ["Discover Egypt", "/map"],
  ["Stories", "/stories"],
  ["About", "/about"],
];
function Brand() {
  return (
    <Link to="/" className="brand">
      <img width="36" height="36" src={import.meta.env.BASE_URL + "mark.svg"} alt="" />
      PROVENANCE
    </Link>
  );
}
function Header() {
  const { pathname } = useLocation();
  useEffect(bindHeader, [pathname]);
  return (
    <header className={pathname === "/" ? "homeNav" : ""}>
      <Brand />
      <button
        className="menu"
        aria-label="Open navigation"
        aria-expanded="false"
        aria-controls="main-links"
      >
        <Menu />
        <X />
      </button>
      <nav id="main-links" aria-label="Main">
        {nav.map(([label, path]) => (
          <NavLink key={path} to={path}>
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
function Footer() {
  return (
    <footer>
      <div className="foot">
        <Brand />
        <div>
          <p>
            An independent educational project by Mahmoud Talha, based on the
            team’s museum research database.
          </p>
          <p>
            Collection images and data courtesy of The Metropolitan Museum of
            Art, New York.{" "}
            <a href="https://www.metmuseum.org/hubs/open-access">
              Open Access · CC0 <ArrowUpRight />
            </a>
          </p>
        </div>
        <div>
          {nav.map(([label, path]) => (
            <Link key={path} to={path}>
              {label}
            </Link>
          ))}
        </div>
      </div>
      <div className="footnote">
        <a href="#main" className="return">
          Back to top ↑
        </a>
        PROVENANCE is independent of The Metropolitan Museum of Art and is not
        an official museum website.
      </div>
    </footer>
  );
}
function Reveal({ children }: { children: ReactNode }) {
  return <div className="reveal">{children}</div>;
}
function ImageArt({
  o,
  large = false,
  eager = false,
}: {
  o: Artifact;
  large?: boolean;
  eager?: boolean;
}) {
  const [stage, set] = useState(0);
  if (stage === 2)
    return (
      <span className="missing">Image unavailable · {o.accessionNumber}</span>
    );
  return (
    <img
      alt={o.title}
      src={photo(o.objectID, large && stage === 0)}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      onError={() => set(large && stage === 0 ? 1 : 2)}
    />
  );
}
function Action({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link className="action" to={to}>
      {children}
      <ArrowRight />
    </Link>
  );
}
function Head({
  title,
  to,
  link,
}: {
  title: string;
  to: string;
  link: string;
}) {
  return (
    <div className="sectionHead">
      <h2>{title}</h2>
      <Link className="textLink" to={to}>
        {link} <ArrowUpRight />
      </Link>
    </div>
  );
}
function Tile({ o }: { o: Artifact }) {
  return (
    <Link className="tile" data-id={o.objectID} to={objectUrl(o.objectID)}>
      <div className="frame">
        <ImageArt o={o} />
        <span className="caption">
          {o.medium.split(/[,;\n]/)[0]} <ArrowUpRight />
        </span>
      </div>
      <small>
        {o.period} · {o.accessionNumber}
      </small>
      <h3>{o.title}</h3>
      <p>{o.objectDate}</p>
    </Link>
  );
}
function Gallery({ items }: { items: Artifact[] }) {
  return (
    <div className="gallery" ref={useReorder(items)}>
      {items.map((o) => (
        <Tile o={o} key={o.objectID} />
      ))}
    </div>
  );
}
function Hero() {
  useEffect(bindHero, []);
  const slides = [544184, 544709, 544690].map((id) => {
    const o = find(id)!;
    return {
      title: o.title,
      caption: [o.dynasty, o.accessionNumber].filter(Boolean).join(" · "),
      url: objectUrl(id),
      image: photo(id, true),
    };
  });
  const o = find(544184)!;
  return (
    <section
      className="hero"
      data-slides={JSON.stringify(slides)}
      aria-label="Collection spotlight"
      aria-roledescription="carousel"
    >
      <div className="heroArt">
        <picture className="current">
          <source media="(max-width: 799px)" srcSet={import.meta.env.BASE_URL + "portrait.webp"} />
          <ImageArt o={o} large eager />
        </picture>
      </div>
      <div className="heroShade" />
      <div className="heroCopy">
        <h1>
          {["Discover the", "Stories Behind", "Ancient Egypt."].map(
            (line, i) => (
              <span key={line}>
                <b style={{ animationDelay: i * 60 + "ms" }}>{line} </b>
              </span>
            ),
          )}
        </h1>
        <Action to="/collection">Explore Collection</Action>
      </div>
      <div className="heroBottom">
        <a href="#featured" className="down">
          <ArrowDown /> Scroll to discover
        </a>
        <div className="spot">
          <a aria-live="polite" href={slides[0].url}>
            <span className="legend">
              <span>{slides[0].title}</span> <ArrowUpRight />
              <small>{slides[0].caption}</small>
            </span>
          </a>
          <div className="controls">
            <span className="counter" role="img" aria-label="Object 1 of 3">
              <span>01</span>
              <i>
                <b style={{ transform: "scaleX(0.33333)" }} />
              </i>
              03
            </span>
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                className="circle"
                aria-label={dir === 1 ? "Next spotlight" : "Previous spotlight"}
                data-direction={dir}
              >
                {dir === 1 ? <ArrowRight /> : <ArrowLeft />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
function Home() {
  return (
    <>
      <Hero />
      <div className="wrap">
        <section id="featured">
          <Head
            title="Collection highlights"
            link="All objects"
            to="/collection"
          />
          <Reveal>
            <div className="highlights">
              {[545154, 544709, 543864].map((id) => (
                <Tile o={find(id)!} key={id} />
              ))}
            </div>
          </Reveal>
        </section>
        <Reveal>
          <section className="eraFeature">
            <div className="eraPhoto">
              <picture>
                <source media="(max-width:799px)" srcSet={photo(545123)} />
                <ImageArt o={find(545123)!} large />
              </picture>
            </div>
            <div>
              <small>History in objects</small>
              <h2>Journey through time</h2>
              {[1, 2, 4].map((i) => (
                <Link className="periodLink" key={i} to={"/time?era=" + i}>
                  {periods[i][0]}
                  <small>{periods[i][1]}</small>
                  <ArrowRight />
                </Link>
              ))}
              <Link className="textLink" to="/time">
                Explore all periods <ArrowUpRight />
              </Link>
            </div>
          </section>
        </Reveal>
        <section>
          <Head
            title="Stories behind the objects"
            to="/stories"
            link="Read all stories"
          />
          <StoryList limit={2} />
        </section>
        <section className="craft">
          <Link to={objectUrl(544321)}>
            <ImageArt o={find(544321)!} large />
            <span>
              Detail · Broad Collar of Wah <ArrowUpRight />
            </span>
          </Link>
          <div>
            <small>Craftsmanship · {find(544321)!.period}</small>
            <h2>Thread by thread</h2>
            <p>
              Follow the rows of faience beads in Wah’s broad collar. Linen
              thread holds them in place. Compare the same materials in his
              bracelet.
            </p>
            <Link className="textLink" to={objectUrl(544321)}>
              Examine the collar <ArrowRight />
            </Link>
            <Link className="textLink" to={objectUrl(545174)}>
              See the bracelet <ArrowRight />
            </Link>
          </div>
        </section>
        <div className="numbers">
          {[
            [objects.length, "Museum objects"],
            [
              unique(objects.map((o) => o.artifactType)).length,
              "Artifact types",
            ],
            [objects.filter((o) => o.excavation).length, "Excavation records"],
          ].map(([v, l]) => (
            <div key={l}>
              <span>{v}</span>
              {l}
            </div>
          ))}
        </div>
        <section className="river">
          <div>
            <small>From Abu Rawash to Thebes</small>
            <h2>Discover Egypt</h2>
            <p>
              Trace the Nile through {paths.sites.length} places recorded in the
              collection. Select a place to see the objects linked to it.
            </p>
            <Action to="/map">Open the map</Action>
          </div>
          <div className="places">
            {paths.sites.map((s) => (
              <Link key={s.id} to={"/map?place=" + encodeURIComponent(s.name)}>
                {s.name} <ArrowUpRight />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
function Intro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="intro">
      <h1>{title}</h1>
      <p>{children}</p>
    </div>
  );
}
function Collection() {
  const [params, set] = useSearchParams();
  const get = (k: string) => params.get(k) || "";
  const change = (name: string, value: string) => {
    const copy = new URLSearchParams(params);
    if (value) copy.set(name, value);
    else copy.delete(name);
    if (name !== "show") copy.delete("show");
    set(copy, { replace: true });
  };
  const fields: [string, string, string[]][] = [
    ["period", "periods", unique(objects.map((o) => o.period))],
    ["dynasty", "dynasties", unique(objects.map((o) => o.dynasty))],
    ["material", "materials", unique(objects.flatMap(materials))],
    ["type", "types", unique(objects.map((o) => o.artifactType))],
  ];
  const site = get("site");
  const matches = objects.filter(
    (o) =>
      (!site || atSite(o, site)) &&
      (!get("period") || o.period === get("period")) &&
      (!get("dynasty") || o.dynasty === get("dynasty")) &&
      (!get("type") || o.artifactType === get("type")) &&
      (!get("material") || materials(o).includes(get("material"))) &&
      [
        o.title,
        o.accessionNumber,
        o.reign,
        o.medium,
        o.dynasty,
        o.period,
        o.objectID,
        o.subregion,
        o.locale,
        o.artifactType,
      ]
        .join(" ")
        .toLowerCase()
        .includes(get("q").trim().toLowerCase()),
  );
  if (get("sort") === "title")
    matches.sort((a, b) => a.title.localeCompare(b.title));
  if (get("sort") === "number")
    matches.sort((a, b) =>
      a.accessionNumber.localeCompare(b.accessionNumber, "en", {
        numeric: true,
      }),
    );
  if (get("sort") === "era")
    matches.sort(
      (a, b) =>
        periods.findIndex(([era]) => inEra(a, era)) -
        periods.findIndex(([era]) => inEra(b, era)),
    );
  const visible = Math.max(12, Number(get("show")) || 12);
  return (
    <div className="wrap page">
      <Intro title="Explore the collection">
        {objects.length} objects from The Metropolitan Museum of Art, New York
      </Intro>
      <div className="tools">
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Search objects"
            placeholder="Search objects or accession numbers"
            value={get("q")}
            onChange={(e) => change("q", e.target.value)}
          />
        </label>
        {fields.map(([key, label, values]) => (
          <label className="select" key={key}>
            <select
              aria-label={key}
              value={get(key)}
              onChange={(e) => change(key, e.target.value)}
            >
              <option value="">All {label}</option>
              {values.map((v) => (
                <option value={v} key={v}>
                  {v[0].toUpperCase() + v.slice(1)}
                </option>
              ))}
            </select>
            <ChevronDown />
          </label>
        ))}
      </div>
      <div className="results">
        <span role="status">
          {matches.length} {matches.length === 1 ? "object" : "objects"}
          {site ? " · " + site : ""}
        </span>
        {params.size > 0 && (
          <button onClick={() => set({})}>
            Clear filters <X />
          </button>
        )}
        <select
          aria-label="Sort by"
          value={get("sort")}
          onChange={(e) => change("sort", e.target.value)}
        >
          <option value="">Curated order</option>
          <option value="title">Title A–Z</option>
          <option value="era">Historical period</option>
          <option value="number">Accession number</option>
        </select>
      </div>
      {matches.length ? (
        <div>
          <Gallery items={matches.slice(0, visible)} />
        </div>
      ) : (
        <h2>No matches. Try a different search or clear the filters.</h2>
      )}
      {matches.length > visible && (
        <button
          className="action more"
          onClick={() => change("show", String(visible + 12))}
        >
          Show more objects <ChevronDown />
        </button>
      )}
    </div>
  );
}
function Viewer({ o }: { o: Artifact }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [scale, zoom] = useState(1);
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<number[]>([]);
  function resize(next: number) {
    const a = area.current!;
    const x = (a.scrollLeft + a.clientWidth / 2) / scale,
      y = (a.scrollTop + a.clientHeight / 2) / scale;
    zoom(next);
    requestAnimationFrame(() =>
      a.scrollTo(x * next - a.clientWidth / 2, y * next - a.clientHeight / 2),
    );
  }
  return (
    <div className="viewer">
      <button
        className="frame"
        aria-label={"Zoom image of " + o.title}
        onClick={() => {
          zoom(1);
          modal.current?.showModal();
        }}
      >
        <ImageArt o={o} large eager />
        <span className="circle">
          <ZoomIn />
        </span>
      </button>
      <p>
        Image ·{" "}
        <a href="https://www.metmuseum.org/hubs/open-access">
          The Met Open Access · CC0
        </a>
      </p>
      <dialog ref={modal} aria-label={o.title}>
        <div className="zoomtools">
          <button
            className="reset"
            onClick={() => resize(1)}
            aria-label="Reset zoom"
          >
            {scale * 100}%
          </button>
          <button
            className="circle"
            aria-label="Zoom out"
            disabled={scale <= 1}
            onClick={() => resize(scale - 0.5)}
          >
            <ZoomOut />
          </button>
          <button
            className="circle"
            aria-label="Zoom in"
            disabled={scale >= 3}
            onClick={() => resize(scale + 0.5)}
          >
            <ZoomIn />
          </button>
          <button
            className="circle"
            aria-label="Close image"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
        </div>
        <div
          className="zoomArea"
          ref={area}
          tabIndex={0}
          aria-label="Image viewer"
          role="region"
          onDoubleClick={() => resize(scale === 1 ? 2 : 1)}
          onPointerDown={(e) => {
            if (e.pointerType === "mouse" && scale > 1) {
              const a = e.currentTarget;
              a.setPointerCapture(e.pointerId);
              drag.current = [
                e.clientX + a.scrollLeft,
                e.clientY + a.scrollTop,
              ];
            }
          }}
          onPointerMove={(e) => {
            if (
              e.currentTarget.hasPointerCapture(e.pointerId) &&
              drag.current.length
            )
              e.currentTarget.scrollTo(
                drag.current[0] - e.clientX,
                drag.current[1] - e.clientY,
              );
          }}
          onLostPointerCapture={() => (drag.current = [])}
          onDragStart={(e) => e.preventDefault()}
        >
          <div style={{ height: scale * 100 + "%", width: scale * 100 + "%" }}>
            <ImageArt o={o} large />
          </div>
        </div>
      </dialog>
    </div>
  );
}
function Detail() {
  const o = find(Number(useParams().id));
  if (!o) return <Missing />;
  const era = periods.find(([e]) => inEra(o, e));
  const record = stories.find((s) => s.key === o.objectID);
  const pairs = objects
    .filter((x) => x.objectID !== o.objectID)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3);
  function score(other: Artifact) {
    return (
      Number(!!o?.locus && other.locus === o.locus) * 4 +
      Number(!!o?.reign && other.reign === o.reign) * 2 +
      Number(other.artifactType === o?.artifactType) * 3 +
      Number(other.period === o?.period) * 2 +
      Number(!!o?.dynasty && other.dynasty === o.dynasty)
    );
  }
  const facts = [
    ["Period", o.period],
    ["Dynasty", o.dynasty],
    ["Reign", o.reign],
    ["Material", o.medium],
    ["Dimensions", o.dimensions],
    [
      "Geography",
      [o.geographyType, o.region, o.subregion, o.locale, o.locus]
        .filter(Boolean)
        .join(" · "),
    ],
    ["Excavation", o.excavation],
    ["Credit line", o.creditLine],
  ];
  const entries = [...o.events];
  if (o.excavation)
    entries.push({
      date: o.excavation,
      label: "Excavation record",
      body: [o.region, o.subregion, o.locale, o.locus]
        .filter(Boolean)
        .join(" · "),
      url: o.objectURL,
    });
  const year = (s: string) => Number(s.match(/\d{4}/)?.[0] ?? 9999);
  entries.sort((a, b) => year(a.date) - year(b.date));
  return (
    <div className="wrap page">
      <Link className="textLink back" to="/collection">
        <ArrowLeft /> Collection
      </Link>
      <div className="detail">
        <Viewer o={o} />
        <div>
          <small>The Met · {o.accessionNumber}</small>
          <h1>{o.title}</h1>
          <p className="date">{o.objectDate}</p>
          {record && (
            <Link to={"/stories/" + record.id} className="textLink">
              {record.title} <ArrowUpRight />
            </Link>
          )}
          <details open>
            <summary>
              Catalog details <ChevronDown />
            </summary>
            <dl>
              {facts.map(
                ([label, value]) =>
                  value &&
                  value !== "From" && (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ),
              )}
            </dl>
          </details>
          <a className="textLink" href={o.objectURL}>
            Original record at The Met <ArrowUpRight />
          </a>
          {era && (
            <div className="context">
              <small>Historical context · {era[0]}</small>
              <p>{era[2]}</p>
              <Link
                className="textLink"
                to={"/time?era=" + periods.indexOf(era)}
              >
                See this period <ArrowRight />
              </Link>
            </div>
          )}
        </div>
      </div>
      <section className="history">
        <div>
          <h2>Documented history</h2>
          <p>
            {o.ownership.length
              ? "The evidence supports a transfer to The Metropolitan Museum of Art. Earlier ownership and the full chain of title remain incomplete."
              : "No verified ownership history is available for this object in the current dataset."}
          </p>
          <p>
            Excavation, collection and exhibition dates describe separate
            events. Funding credits alone do not establish ownership.
          </p>
          {o.ownership.map((r, i) => (
            <a key={r.url} className="citation" href={r.url}>
              Ownership evidence {i + 1} <ArrowUpRight />
            </a>
          ))}
        </div>
        <div>
          {entries.length ? (
            entries.map((e, i) => (
              <article className="entry" key={e.date + i}>
                <small>{e.date}</small>
                <h3>{e.label}</h3>
                <p>{e.body}</p>
                <a className="textLink" href={e.url}>
                  Source <ArrowUpRight />
                </a>
              </article>
            ))
          ) : (
            <p>
              The catalog combines multiple component credits. A single
              acquisition date cannot be assigned.
            </p>
          )}
        </div>
      </section>
      <section>
        <Head title="Related objects" to="/collection" link="Full collection" />
        <Gallery items={pairs} />
      </section>
    </div>
  );
}
function Time() {
  const [params, set] = useSearchParams();
  const current = periods[Number(params.get("era"))]
    ? Number(params.get("era"))
    : 0;
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = rail.current!,
      b = r.querySelector<HTMLButtonElement>('[aria-pressed="true"]')!;
    if (r.scrollWidth > r.clientWidth)
      r.scrollTo({
        left: b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [current]);
  const [name, dates, description] = periods[current];
  const all = objects.filter((o) => inEra(o, name));
  const dynasty = params.get("dynasty");
  const items = all.filter((o) => !dynasty || o.dynasty === dynasty);
  return (
    <div className="wrap page">
      <Intro title="Journey through time">
        Select a period to see its dynasties and objects. These approximate
        dates follow <a href={chronology}>UCL’s Egyptian chronology</a>. Object
        dates follow The Met and can cross period boundaries.
      </Intro>
      <div className="track">
        <span>
          Period {current + 1} of {periods.length}
        </span>
        <i>
          <b
            style={{ transform: `scaleX(${(current + 1) / periods.length})` }}
          />
        </i>
        {[-1, 1].map((d) => (
          <button
            key={d}
            className="circle"
            aria-label={d === 1 ? "Next period" : "Previous period"}
            disabled={!periods[current + d]}
            onClick={() => set({ era: String(current + d) }, { replace: true })}
          >
            {d === 1 ? <ArrowRight /> : <ArrowLeft />}
          </button>
        ))}
      </div>
      <div className="chron">
        <div className="eras" ref={rail}>
          {periods.map(([period, date], i) => (
            <button
              key={period}
              aria-pressed={current === i}
              onClick={() => set({ era: String(i) }, { replace: true })}
            >
              {period}
              <small>{date}</small>
            </button>
          ))}
        </div>
        <div aria-live="polite" key={current} className="period transitionPage">
          <Link to={objectUrl(all[0].objectID)}>
            <ImageArt o={all[0]} large />
            <span>
              {all[0].title} <ArrowUpRight />
            </span>
          </Link>
          <small>
            {dates} · {all.length} objects
          </small>
          <h2>{name}</h2>
          <p>{description}</p>
          <a className="textLink" href="#periodObjects">
            View objects <ArrowDown />
          </a>
        </div>
      </div>
      <section id="periodObjects">
        <h2>Objects from this period</h2>
        <div className="chips">
          {[null, ...unique(all.map((o) => o.dynasty))].map((d) => (
            <button
              aria-pressed={d === dynasty}
              key={d || "all"}
              onClick={() =>
                set(
                  { era: String(current), ...(d ? { dynasty: d } : {}) },
                  { replace: true },
                )
              }
            >
              {d || "All dynasties"}
            </button>
          ))}
        </div>
        {items.length ? (
          <Gallery items={items} />
        ) : (
          <p>No records for that dynasty in this period.</p>
        )}
      </section>
    </div>
  );
}
function Discover() {
  const [params, set] = useSearchParams();
  const active =
    paths.sites.find((s) => s.name === params.get("place"))?.name || "Thebes";
  const select = (place: string) => set({ place }, { replace: true });
  const site = paths.sites.find((s) => s.name === active)!;
  const items = objects.filter((o) => atSite(o, active));
  const mapped = objects.filter((o) =>
    paths.sites.some((s) => atSite(o, s.name)),
  );
  const labels = [
    [154, 72],
    [410, 88],
    [435, 133],
    [150, 166],
    [155, 222],
    [435, 239],
    [186, 310],
    [463, 344],
  ];
  return (
    <div className="wrap page">
      <Intro title="Discover Egypt">
        Follow the Nile to eight places recorded by The Met. The map connects{" "}
        {mapped.length} objects with named areas of origin. Markers represent
        areas, never precise findspots.
      </Intro>
      <div className="atlas">
        <div className="map">
          <svg
            viewBox="0 0 560 508"
            role="group"
            aria-label="Map of Egypt with eight selectable places"
          >
            <path d={paths.land} fill="#29271f" stroke="#756448" />
            <path d={paths.nile} fill="none" stroke="#9fbabb" strokeWidth="2" />
            <text x="168" y="26">
              Mediterranean Sea
            </text>
            <text x="90" y="397" className="country">
              Egypt
            </text>
            {paths.sites.map((s, i) => {
              const [x, y] = labels[i];
              return (
                <g
                  role="button"
                  aria-label={s.name}
                  aria-pressed={s.name === active}
                  key={s.name}
                  tabIndex={0}
                  onClick={() => select(s.name)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      select(s.name);
                    }
                  }}
                >
                  <line x1={s.x} y1={s.y} x2={x} y2={y} />
                  <circle className="ring" cx={s.x} cy={s.y} r="7" />
                  <circle cx={s.x} cy={s.y} r="2.4" />
                  <rect x={x - 58} y={y - 18} width={116} height={36} rx={2} />
                  <text x={x} y={y + 6} textAnchor="middle">
                    {s.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="site">
          <label>
            <MapPin /> Select a place
            <select value={active} onChange={(e) => select(e.target.value)}>
              {paths.sites.map((s) => (
                <option key={s.name}>{s.name}</option>
              ))}
            </select>
          </label>
          <div aria-live="polite">
            <div key={active} className="transitionPage">
              <small>
                {items.length} {items.length === 1 ? "object" : "objects"}
              </small>
              <h2>{active}</h2>
            </div>
          </div>
          <Link
            key={active}
            className="siteRecord"
            to={objectUrl(items[0].objectID)}
          >
            <div className="frame">
              <ImageArt o={items[0]} />
            </div>
            <h3>{items[0].title}</h3>
          </Link>
          {items.length > 1 && (
            <div className="siteMore" key={"more" + active}>
              {items.slice(1, 4).map((o) => (
                <Link key={o.objectID} to={objectUrl(o.objectID)}>
                  <ImageArt o={o} />
                </Link>
              ))}
            </div>
          )}
          <Action to={"/collection?site=" + encodeURIComponent(active)}>
            Explore {active}
          </Action>
        </div>
      </div>
      <p className="note">
        Representative point for {active} from{" "}
        <a href={"https://pleiades.stoa.org/places/" + site.id}>
          Pleiades · {site.credit}
        </a>
        , <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.
        Points projected onto a simplified modern outline with river data from{" "}
        <a href="https://www.naturalearthdata.com/">Natural Earth</a>. Thebes
        groups several sites on both banks. Objects without a matched location
        remain in the collection.
      </p>
    </div>
  );
}
function StoryList({ limit = 3 }: { limit?: number }) {
  return (
    <div>
      {stories.slice(0, limit).map((s) => (
        <Reveal key={s.id}>
          <Link className="story" to={"/stories/" + s.id}>
            <div className="frame">
              <ImageArt o={find(s.key)!} />
            </div>
            <div>
              <small>{find(s.key)?.period}</small>
              <h3>{s.title}</h3>
              <p>{s.deck}</p>
              <span className="textLink">
                Read the story <ArrowRight />
              </span>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
function Story() {
  const { slug } = useParams();
  const s = stories.find((s) => s.id === slug);
  if (!s) return <Missing />;
  const o = find(s.key)!;
  const refs = [
    o.objectURL,
    ...unique(o.events.map((e) => e.url)).filter((url) => url !== o.objectURL),
  ];
  return (
    <article className="wrap page essay">
      <Link className="textLink" to="/stories">
        <ArrowLeft /> Stories
      </Link>
      <Intro title={s.title}>{s.deck}</Intro>
      <div className="detail">
        <Viewer o={o} />
        <div>
          {s.sections.map(([heading, copy]) => (
            <div className="chapter" key={heading}>
              <h2>{heading}</h2>
              <p>{copy}</p>
            </div>
          ))}
          <Action to={objectUrl(o.objectID)}>View the object</Action>
          <h3>Sources</h3>
          {refs.map((ref, i) => (
            <a href={ref} key={ref} className="citation">
              {i === 0 ? "Museum record" : "Historical evidence " + i}
              <ArrowUpRight />
            </a>
          ))}
        </div>
      </div>
      <section>
        <Head
          title="A closer comparison"
          to={objectUrl(s.pair)}
          link="View related record"
        />
        <Tile o={find(s.pair)!} />
      </section>
    </article>
  );
}
function About() {
  return (
    <div className="wrap page">
      <Intro title="About PROVENANCE">
        An independent educational museum by Mahmoud Talha. This website has no
        affiliation with The Metropolitan Museum of Art or any official museum.
      </Intro>
      <div className="detail">
        <div className="frame portrait">
          <ImageArt o={find(545147)!} />
        </div>
        <div className="aboutCopy">
          <h2>Who owned it?</h2>
          <p>
            Ancient objects often come with more than one history. An
            inscription might identify the person depicted. An excavation record
            tells us where something was found. Establishing who owned it
            requires different evidence.
          </p>
          <h2>The academic project</h2>
          <p>
            Whose Was It? began as a team information modeling project. Nineteen
            related SQL Server tables separate ownership, custody, events,
            claims and supporting sources. The design targets third normal form.
            For example, a source is stored once and can support multiple claims
            through a linking table.
          </p>
          <p>
            The research application queries SQL Server through Python, PyODBC
            and FastAPI. It includes fictional scenarios for testing. This
            public edition includes only the curated Egyptian records matched to
            The Met.
          </p>
          <h2>How this site works</h2>
          <p>
            A read-only export matches real catalog records to Met IDs,
            accessions and public-domain photographs. React, TypeScript and Vite
            serve the resulting static collection with local WebP photographs.
            No database credentials or live research services are required in
            the browser.
          </p>
          <p>
            Each object links to its museum entry. Dates and attribution retain
            the museum’s qualifications. Claims represent documented evidence,
            not a guarantee of an unbroken history.
          </p>
          <h2>Credits</h2>
          <p>Public site development · Mahmoud Talha</p>
          <p>
            Original academic team · Mahmoud Talha Hassan, Youssef Sameh Anwar,
            Abdelrahman Saeed Aboulhadid, Amr Khaled Mostafa, Soha Sayed Ahmed
            El Sayed Ahmed Allam and Seif Osama Sobhy.
          </p>
          <p>
            Photography and catalog data ·{" "}
            <a href="https://www.metmuseum.org/hubs/open-access">
              The Metropolitan Museum of Art, Open Access (CC0)
            </a>
            . Historical period framework ·{" "}
            <a href={chronology}>UCL Digital Egypt</a>. Geographic sources and
            licenses are listed on the <Link to="/map">map</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
function Missing() {
  return (
    <div className="wrap page error">
      <small>404</small>
      <h1>Page not found</h1>
      <Action to="/collection">Explore Collection</Action>
    </div>
  );
}
export class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="wrap page error">
        <h1>This page could not load</h1>
        <a href="/">Return to the museum</a>
      </div>
    ) : (
      this.props.children
    );
  }
}
export function App() {
  const { pathname, search } = useLocation();
  useExhibition(pathname, search);

  useEffect(() => {
    const heading = document.querySelector("h1")?.textContent?.trim();
    document.title =
      pathname === "/"
        ? "PROVENANCE — Discover the Stories Behind Ancient Egypt"
        : heading + " · PROVENANCE";
    if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelector("main")?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main
        tabIndex={-1}
        id="main"
        key={pathname}
        className={pathname === "/" ? undefined : "transitionPage"}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/artifact/:id" element={<Detail />} />
          <Route path="/time" element={<Time />} />
          <Route path="/map" element={<Discover />} />
          <Route
            path="/stories"
            element={
              <div className="wrap page">
                <Intro title="Stories">
                  Read the clues left in a face, a burial and a restored statue.
                </Intro>
                <StoryList />
              </div>
            }
          />
          <Route path="/stories/:slug" element={<Story />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
