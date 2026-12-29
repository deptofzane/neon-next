"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import SplitText from "./split-text";
import FadeIn from "./fade-in";
import { noto } from "./fonts";

type SocialLink = {
  href: string;
  src: string;
  alt: string;
  iconClassName?: string;
};

const SOCIAL_LINKS: SocialLink[] = [
  {
    href: "https://www.instagram.com/neonnomadmusic/",
    src: "/icon-insta.png",
    alt: "instagram icon",
  },
  {
    href: "https://www.youtube.com/channel/UCHffb8ohP0WCz1CxUuUMRUA",
    src: "/icon-youtube.png",
    alt: "youtube icon",
  },
  {
    href: "https://www.amazon.com/music/player/artists/B072HM9X7R/neon-nomad",
    src: "/amazon-music-icon.svg",
    alt: "amazon music icon",
    iconClassName: "grayscale",
  },
  {
    href: "https://music.apple.com/us/artist/neon-nomad/1857858809",
    src: "/icon-apple-music.png",
    alt: "apple music icon",
  },
  {
    href: "https://www.pandora.com/artist/neon-nomad/ARkngVbpp4JwPVX",
    src: "/pandora-color-icon.svg",
    alt: "Pandora music icon",
    iconClassName: "grayscale",
  },
  {
    href: "https://open.spotify.com/artist/6gHtxBEhUPbGXMLDPkAIbT",
    src: "/icon-spotify.png",
    alt: "Spotify icon",
  },
  {
    href: "https://tidal.com/artist/8732879",
    src: "/tidal-white-icon.svg",
    alt: "Tidal icon",
  },
];

const MENU_ID = "mobile-menu";

/** Each icon gets its own FadeIn so the delays can be staggered by position. */
function SocialIcons({
  startDelay,
  size,
}: {
  startDelay: number;
  size: number;
}) {
  return SOCIAL_LINKS.map((link, i) => (
    <a
      key={link.href}
      className={"opacity-hover"}
      href={link.href}
      target="_blank"
    >
      <Image
        className={link.iconClassName}
        src={link.src}
        alt={link.alt}
        width={size}
        height={size}
      />
    </a>
  ));
}

/** Each icon gets its own FadeIn so the delays can be staggered by position. */
function FadeInSocialIcons({
  startDelay,
  size,
}: {
  startDelay: number;
  size: number;
}) {
  return SOCIAL_LINKS.map((link, i) => (
    <FadeIn
      key={link.href}
      orientation="horizontal"
      delay={startDelay + i * 50}
      className="opacity-hover"
    >
      <a href={link.href} target="_blank">
        <Image
          className={link.iconClassName}
          src={link.src}
          alt={link.alt}
          width={size}
          height={size}
        />
      </a>
    </FadeIn>
  ));
}

export default function TopMenu() {
  const [open, setOpen] = useState(false);

  // While the mobile menu is open: lock page scrolling, close on Escape, and
  // close if the window grows to desktop width (where the menu is hidden).
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 48rem)"); // Tailwind's md
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  return (
    <>
      {/* Desktop: inline menu row */}
      <div className="hidden md:flex p-4 justify-between gap-3 lg:min-w-4xl">
        <div className="flex gap-6 items-center">
          {/* <div className={`${noto.className} text-lg opacity-hover cursor-pointer`}>
            Music
          </div> */}
          <div
            className={`${noto.className} text-lg opacity-hover cursor-pointer`}
          >
            Music
          </div>
          {/* <div className={`${noto.className} text-lg opacity-hover cursor-pointer`}>
            Contact
          </div> */}
          <div
            className={`${noto.className} text-lg opacity-hover cursor-pointer`}
          >
            Contact
          </div>
        </div>
        <div className="flex items-center gap-4">
          <SocialIcons startDelay={500} size={24} />
        </div>
      </div>

      {/* Mobile: hamburger at the right end of the menu row. It scrolls with
          the page; `relative z-50` keeps it above the open dropdown. */}
      <div className="md:hidden flex justify-end">
        <button
          type="button"
          className="relative z-50 flex h-10 w-10 flex-col items-center justify-center gap-1.5"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls={MENU_ID}
          onClick={() => setOpen((o) => !o)}
        >
          {/* Three bars that morph into an X when open */}
          <span
            className={`block h-0.5 w-6 bg-foreground transition-transform duration-300 ${open ? "translate-y-2 rotate-45" : ""}`}
          />
          <span
            className={`block h-0.5 w-6 bg-foreground transition-opacity duration-300 ${open ? "opacity-0" : ""}`}
          />
          <span
            className={`block h-0.5 w-6 bg-foreground transition-transform duration-300 ${open ? "-translate-y-2 -rotate-45" : ""}`}
          />
        </button>
      </div>

      {/* Mobile: full-screen dropdown. Mounted only while open, so the
          fade-in animations replay each time it opens. */}
      {open && (
        <div
          id={MENU_ID}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="md:hidden fixed inset-0 z-40 flex flex-col items-center justify-center gap-10 bg-background"
        >
          <div className={`${noto.className} text-3xl opacity-hover`}>
            <SplitText text="Music" delay={0} />
          </div>
          <div className={`${noto.className} text-3xl opacity-hover`}>
            <SplitText text="Contact" delay={100} />
          </div>
          <div className="flex items-center gap-6">
            <FadeInSocialIcons startDelay={100} size={32} />
          </div>
        </div>
      )}
    </>
  );
}
