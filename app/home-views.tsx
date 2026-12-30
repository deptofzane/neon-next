"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { enriqueta, noto } from "./fonts";
import type { GradientFlowHandle, GradientTheme } from "./gradient-flow";
import { BAND_PHOTOS, SOCIAL_LINKS, upcomingShows } from "./site-data";
import WaterFlow from "./water-flow";

const EMAIL = "neonnomadmusic@gmail.com";
const PANEL_ID = "view-panel";

type View = "shows" | "music" | "about" | "contact";

const VIEWS: Record<View, { theme: GradientTheme; textColor: string }> = {
  shows: { theme: "ember", textColor: "text-night-sky" },
  music: { theme: "turquoise", textColor: "text-[#fff9ed]" },
  about: { theme: "campfire", textColor: "text-[#fff9ed]" },
  contact: { theme: "title-red", textColor: "text-[#fff9ed]" },
};

// The open view lives in the URL hash (such as /#shows), so every view can be
// shared and the Back button works.
function readView(): View | null {
  const hash = window.location.hash.slice(1);
  return Object.hasOwn(VIEWS, hash) ? (hash as View) : null;
}

function subscribeToView(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
  };
}

function openView(view: View | null) {
  const { pathname, search } = window.location;
  window.history.pushState(null, "", view ? `#${view}` : pathname + search);
  // pushState doesn't announce itself
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export default function HomeViews() {
  const view = useSyncExternalStore(subscribeToView, readView, () => null);
  const blocksRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const gradientRef = useRef<GradientFlowHandle>(null);
  const previousViewRef = useRef<View | null>(null);

  // Send out a wave from the panel's bottom right corner, where the close button
  // was. It has to be the exact corner: starting at the button, just inside, the
  // wave bounces off both edges at once and looks like four.
  function rippleFromCorner() {
    if (!panelRef.current) return;
    const { right, bottom } = panelRef.current.getBoundingClientRect();
    gradientRef.current?.ripple(right, bottom);
  }

  useEffect(() => {
    const previous = previousViewRef.current;
    previousViewRef.current = view;
    const blocks = blocksRef.current;
    // About covers the blocks, so focus on one moves to the close button
    if (view === "about" && blocks?.contains(document.activeElement)) {
      closeRef.current?.focus({ preventScroll: true });
    }
    if (!previous || view) return;
    // Closing hides whatever had focus, so hand it back to the view's block
    blocks
      ?.querySelector<HTMLElement>(`[data-view="${previous}"]`)
      ?.focus({ preventScroll: true });
    // About has to shrink first: see onTransitionEnd
    if (previous !== "about") rippleFromCorner();
  }, [view]);

  useEffect(() => {
    if (!view) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") openView(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [view]);

  const block = (name: View, label: string, className: string) => (
    <button
      type="button"
      data-view={name}
      aria-expanded={view === name}
      aria-controls={PANEL_ID}
      onClick={() => openView(view === name ? null : name)}
      className={`${noto.className} ${VIEWS[name].textColor} flex cursor-pointer items-end justify-end p-3 text-right text-2xl leading-none transition-[filter] duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lawn-chair ${view === name ? "brightness-85" : ""} ${className}`}
    >
      {label}
    </button>
  );

  return (
    <>
      <section
        id={PANEL_ID}
        ref={panelRef}
        // z-10 keeps the page's scratches behind the panel
        className="relative z-10 min-h-72 flex-1 very-short:min-h-60"
      >
        {/* For About, this grows to the screen edges. Each distance undoes the
            space around the panel in page.tsx: the padding above (3rem), the
            padding or centring at the sides, and below, the padding plus the
            title and blocks (three 5rem rows, with a 0.5rem gap above each). */}
        <div
          className={`absolute overflow-hidden transition-[top,right,bottom,left] duration-700 ease-in-out motion-reduce:transition-none ${view === "about" ? "-top-12 -bottom-[19.5rem] inset-x-[min(-1.5rem,12.5rem-50vw)] very-short:-top-6 very-short:-bottom-[18rem]" : "inset-0"}`}
          onTransitionEnd={(e) => {
            // Every side finishes at once, so only listen to one
            if (e.target !== e.currentTarget || e.propertyName !== "bottom")
              return;
            if (!view) rippleFromCorner();
          }}
        >
          <WaterFlow
            ref={gradientRef}
            theme={view ? VIEWS[view].theme : "original"}
            ripples={!view}
            // Below this height the page scrolls, so let vertical swipes through
            className="absolute inset-0 h-full w-full [@media(max-height:551px)]:touch-pan-y"
          />
          <Overlay name="shows" view={view}>
            <Shows />
          </Overlay>
          <Overlay name="music" view={view}>
            <SocialIcons />
          </Overlay>
          <Overlay
            name="about"
            view={view}
            // Sized by the screen, not the panel, so the photos keep their
            // size and places while the panel grows and shrinks around them
            contentClassName="md:w-[min(100vw-3rem,64rem)] md:max-w-none"
          >
            <About />
          </Overlay>
          <Overlay name="contact" view={view}>
            <p className="text-center min-[360px]:text-xl">
              For questions, comments, or recipes, email{" "}
              <a
                href={`mailto:${EMAIL}`}
                className="underline underline-offset-4"
              >
                {EMAIL}
              </a>
            </p>
          </Overlay>
          {view && (
            <button
              ref={closeRef}
              type="button"
              aria-label="Close"
              onClick={() => openView(null)}
              // On screens too short for the page, such as a phone on its side,
              // About is taller than the screen, so keep this in view
              className={`${view === "about" ? "[@media(max-height:551px)]:fixed" : ""} absolute bottom-0 right-0 flex size-12 cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-4 ${VIEWS[view].textColor}`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="size-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M3 3l14 14M17 3L3 17" />
              </svg>
            </button>
          )}
        </div>
      </section>
      <div
        ref={blocksRef}
        inert={view === "about"}
        className="grid auto-rows-[5rem] grid-cols-2 gap-2"
      >
        {/* Night sky: the page background shows through */}
        <h1
          className={`${enriqueta.className} col-span-2 flex items-center justify-center text-5xl leading-none text-lawn-chair`}
        >
          neon nomad
        </h1>
        {block("shows", "Shows", "bg-ember")}
        {block("music", "Music & Social", "bg-turquoise")}
        {block("about", "About", "bg-campfire")}
        {block("contact", "Contact", "bg-title-red")}
      </div>
    </>
  );
}

// All overlays stay mounted so they can fade out as well as in. `invisible`
// keeps closed ones away from the keyboard and screen readers. The bottom
// margin leaves room for the close button.
function Overlay({
  name,
  view,
  contentClassName = "",
  children,
}: {
  name: View;
  view: View | null;
  contentClassName?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`${noto.className} ${VIEWS[name].textColor} absolute inset-x-0 bottom-12 top-0 flex flex-col overflow-x-hidden overflow-y-auto px-3 pt-12 transition-[opacity,visibility] duration-700 min-[360px]:px-6 very-short:pt-6 ${view === name ? "" : "invisible opacity-0"}`}
    >
      <div className={`my-auto w-full max-w-88 self-center ${contentClassName}`}>
        {children}
      </div>
    </div>
  );
}

const neverChanges = () => () => {};
const startOfToday = () => new Date().setHours(0, 0, 0, 0);

function Shows() {
  // The page is prerendered, so "today" has to come from the visitor's browser.
  // Until then this is 0, which includes every show.
  const today = useSyncExternalStore(neverChanges, startOfToday, () => 0);
  const shows = upcomingShows.filter(({ date }) => Date.parse(date) >= today);

  if (shows.length === 0) {
    return <p className="text-center text-xl">No upcoming shows</p>;
  }
  return (
    <>
      <h2
        className={`${enriqueta.className} mb-6 text-center text-2xl leading-none very-short:mb-3`}
      >
        Upcoming shows
      </h2>
      <ul className="flex flex-col gap-6 very-short:gap-3 text-center">
        {shows.map(({ date, city, venue, link }) => (
          <li key={`${date} ${venue}`}>
            <p>
              {date} · {city}
            </p>
            <p className="text-xl">
              {link ? (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener"
                  className="underline underline-offset-4"
                >
                  {venue}
                </a>
              ) : (
                venue
              )}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

function About() {
  return (
    <>
      <p className="text-center min-[360px]:text-xl">Scenic Denver.</p>
      <p className="text-center min-[360px]:text-xl">See the sights.</p>
      <p className="text-center min-[360px]:text-xl">Hear a band.</p>
      {/* From tablets up, a masonry layout: photos fill each column from top to
          bottom, and the browser evens out the columns as best it can */}
      <ul className="mt-8 flex flex-col gap-4 md:block md:columns-3">
        {BAND_PHOTOS.map(({ src, width, height, alt, name, corner }) => (
          <li key={src} className="relative md:mb-4 md:break-inside-avoid md:last:mb-0">
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              className="h-auto w-full"
            />
            <p
              className={`${enriqueta.className} absolute p-3 text-xl leading-none text-[#fff9ed] md:text-base md:leading-none lg:text-xl lg:leading-none ${corner}`}
            >
              {name}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

function SocialIcons() {
  return (
    <ul className="mx-auto flex max-w-72 flex-wrap justify-center gap-x-1 gap-y-4 min-[360px]:gap-x-3">
      {SOCIAL_LINKS.map(({ href, src, creamSrc, alt }) => (
        <li key={href}>
          <a
            href={href}
            target="_blank"
            rel="noopener"
            className="opacity-hover flex size-14 items-center justify-center"
          >
            <Image
              src={creamSrc ?? src}
              alt={alt}
              width={40}
              height={40}
              className="size-10 object-contain"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
