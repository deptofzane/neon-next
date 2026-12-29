import TopMenu from "../top-menu";
import { enriqueta, noto } from "../fonts";
import FadeIn from "../fade-in";
import Image from "next/image";
import UpcomingShows from "../upcoming-shows";

export default function Home() {
  return (
    <div className="mt-4 w-svw h-auto mb-24">
      <main className="px-6 m-auto lg:max-w-[80%]">
        <TopMenu />
        <div className="flex flex-col items-center justify-center">
          <div className="flex flex-col lg:flex-row items-center lg:justify-center lg:gap-16">
            <FadeIn className="mt-8" key="neon nomad" orientation="vertical">
              <span className="flex gap-4">
                <span className={`${enriqueta.className} text-5xl m-0`}>
                  neon{" "}
                </span>
                <span
                  className={`${enriqueta.className} text-5xl text-red-400`}
                >
                  nomad
                </span>
              </span>
            </FadeIn>
            <FadeIn key="upcoming" orientation="vertical" delay={50}>
              <div
                className={`${noto.className} text-center text-base md:text-lg mt-6 md:mt-12`}
              >
                EP out now
              </div>
              <Image
                src="/epCoverOnline.png"
                width={500}
                height={500}
                alt="ep cover"
              />
            </FadeIn>
          </div>
          <UpcomingShows />
          <div className="mt-6 w-full">
            <FadeIn key="upcoming" orientation="vertical" delay={100}>
              <div
                className={`${enriqueta.className} text-lg text-center py-2 mt-6 md:mt-10 border-b border-zinc-300/50 md:pb-4 md:text-2xl md:text-left`}
              >
                Music
              </div>
              <div className="mt-4 max-w-full relative overflow-hidden">
                <iframe
                  width="560"
                  height="315"
                  src="https://www.youtube.com/embed/T2cPcoI0ZCs?si=TqLItHhG01XjbYuE"
                  title="YouTube video player"
                  className="w-full md:w-auto"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                ></iframe>
              </div>
            </FadeIn>
          </div>
          <div className="mt-6 w-full">
            <FadeIn key="upcoming" orientation="vertical" delay={100}>
              <div
                className={`${enriqueta.className} text-lg text-center py-2 mt-6 md:mt-10 border-b border-zinc-300/50 md:pb-4 md:text-2xl md:text-left`}
              >
                Contact
              </div>
              <a
                className={`${noto.className} flex flex-col flex-wrap items-center justify-center md:flex-row md:items-start md:justify-start text-center mt-2 text-sm md:text-left md:text-base`}
                href="mailto:neonnomadmusic@gmail.com"
              >
                <p>For questions, comments, or recipes, email &nbsp;</p>
                <p className="border-b w-fit">neonnomadmusic@gmail.com</p>
              </a>
            </FadeIn>
          </div>
        </div>
      </main>
    </div>
  );
}
