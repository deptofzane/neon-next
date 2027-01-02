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

// Shown on the About page in this order. The files are 1056px wide, which is
// sharp on phones at the size they're drawn.
// `corner` is where the name goes: the darkest corner of that photo.
export const BAND_PHOTOS = [
  // {
  //   src: "/band/vocals-and-bass.webp",
  //   name: "Neon Nomad",
  //   corner: "top-0 left-0",
  //   width: 1056,
  //   height: 1584,
  //   alt: "Singer turning toward the bass player on stage",
  // },
  {
    src: "/band/vocals.webp",
    name: "Vivian Laurence",
    corner: "bottom-0 left-0",
    width: 1056,
    height: 1346,
    alt: "Singer at the microphone with eyes closed, under stage lights",
  },
  {
    src: "/band/drums.webp",
    name: "Dan Rodgers",
    corner: "top-0 right-0",
    width: 1056,
    height: 1346,
    alt: "Drummer in a cap and headphones behind the kit in a studio",
  },
  {
    src: "/band/bass.webp",
    name: "Zane Russell",
    corner: "top-0 left-0",
    width: 1056,
    height: 704,
    alt: "Bass player blurred by motion, with the singer behind",
  },
  {
    src: "/band/keys.webp",
    name: "Nick Tagliarino",
    corner: "bottom-0 right-0",
    width: 1056,
    height: 1346,
    alt: "Keyboard player leaning over the keys, with stage lights behind",
  },
  {
    src: "/band/guitar.webp",
    name: "Alec Wenzel",
    corner: "top-0 left-0",
    width: 1056,
    height: 1394,
    alt: "Guitarist looking down mid-solo",
  },
];
