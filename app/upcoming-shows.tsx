import { UpcomingShow } from "./interfaces";
import { noto, enriqueta } from "./fonts";
import FadeIn from "./fade-in";

const upcomingShows: UpcomingShow[] = [
  {
    date: "Jan 9, 2027",
    city: "Denver, CO",
    venue: "Goosetown Tavern",
    link: "https://goosetowntavern.com/",
  },
];

export default function UpcomingShows() {
  return (
    <FadeIn
      key="upcoming"
      orientation="vertical"
      delay={70}
      className="w-full"
    >
      <div className={`${enriqueta.className} text-lg text-center py-2 mt-6 md:mt-10 border-b border-zinc-300/50 md:pb-4 md:text-2xl md:text-left`}>Upcoming</div>
      {upcomingShows.map((upcomingShow) => {
        return UpcomingShowEntry(upcomingShow);
      })}
    </FadeIn>
  );
}

export function UpcomingShowEntry(upcomingShow: UpcomingShow) {
  return (
    <div
      key={upcomingShow.date}
      className={`${noto.className} w-full flex flex-col md:flex-row justify-between items-center border-b border-zinc-300/50 pt-2 pb-3`}
    >
      <span className="w-full text-center text-sm py-0.5 md:py-0 md:w-[33%] md:text-base">{upcomingShow.date}</span>
      <span className="w-full text-center text-sm py-0.5 md:py-0 md:w-[33%] md:text-base">{upcomingShow.city}</span>
      <span className="w-full text-center text-sm py-0.5 md:py-0 md:w-[33%] md:text-base">
        {!!upcomingShow.link ? (
          <a href={upcomingShow.link} className="border-b">
            {upcomingShow.venue}
          </a>
        ) : (
          upcomingShow.venue
        )}
      </span>
    </div>
  );
}
