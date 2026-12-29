// Content shared by the home page and the older /v1 pages.
import type { UpcomingShow } from "./interfaces";

export const upcomingShows: UpcomingShow[] = [
  {
    date: "Jan 9, 2027",
    city: "Denver, CO",
    venue: "Roxy on Broadway",
    link: "https://broadwayroxy.com/",
  },
  {
    date: "Feb 12, 2027",
    city: "Denver, CO",
    venue: "Goosetown Tavern",
    link: "https://goosetowntavern.com/",
  },
];

type SocialLink = {
  href: string;
  src: string;
  /** All-cream version, where `src` is another colour */
  creamSrc?: string;
  alt: string;
  iconClassName?: string;
};

export const SOCIAL_LINKS: SocialLink[] = [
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
    creamSrc: "/amazon-music-icon-cream.svg",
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
    creamSrc: "/pandora-icon-cream.svg",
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
    creamSrc: "/tidal-icon-cream.svg",
    alt: "Tidal icon",
  },
];
