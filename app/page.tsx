import FilmTexture from "./film-texture";
import { enriqueta } from "./fonts";
import GradientPattern from "./gradient-pattern";

export default function Home() {
  return (
    <div className="relative isolate flex min-h-svh w-full justify-center overflow-hidden bg-night-sky">
      <main className="flex w-full max-w-md flex-col gap-2 px-6 py-12">
        <section className="relative min-h-72 flex-1 overflow-hidden">
          <GradientPattern className="absolute inset-0 h-full w-full" />
        </section>
        <div className="grid auto-rows-[5rem] grid-cols-2 gap-2">
          {/* Night sky: the page background shows through */}
          <h1
            className={`${enriqueta.className} col-span-2 flex items-center justify-center text-5xl leading-none text-lawn-chair`}
          >
            neon nomad
          </h1>
          {/* Campfire, turquoise, ember, title red */}
          <div className="bg-ember" />
          <div className="bg-turquoise" />
          {/* <div className="bg-title-red" />
          <div className="bg-campfire" /> */}
          <div className="col-span-2 bg-title-red" />
          <div className="col-span-2 bg-campfire" />
        </div>
      </main>
      <FilmTexture />
    </div>
  );
}
