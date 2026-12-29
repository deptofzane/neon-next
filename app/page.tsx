import FilmTexture from "./film-texture";
import { enriqueta, noto } from "./fonts";
import GradientFlow from "./gradient-flow";

const BLOCK_LABEL = `${enriqueta.className} flex items-end justify-end p-3 text-2xl leading-none text-night-sky`;

export default function Home() {
  return (
    <div className="relative isolate flex min-h-svh w-full justify-center overflow-hidden bg-night-sky">
      <main className="flex w-full max-w-md flex-col gap-2 px-6 py-12">
        <section className="relative min-h-72 flex-1 overflow-hidden">
          <GradientFlow className="absolute inset-0 h-full w-full" />
        </section>
        <div className="grid auto-rows-[5rem] grid-cols-2 gap-2">
          {/* Night sky: the page background shows through */}
          <h1
            className={`${enriqueta.className} col-span-2 flex items-center justify-center text-5xl leading-none text-lawn-chair`}
          >
            neon nomad
          </h1>
          {/* Ember, turquoise, title red, campfire */}
          <div className={`${BLOCK_LABEL} ${noto.className} bg-ember`}>
            Shows
          </div>
          <div className={`${BLOCK_LABEL} ${noto.className} bg-turquoise`}>
            Music
          </div>
          <div className="col-span-2 bg-title-red" />
          <div
            className={`${BLOCK_LABEL} ${noto.className} col-span-2 bg-campfire`}
          >
            Contact
          </div>
          {/* <div className="col-span-2 bg-ember" />
          <div className="col-span-4 bg-turquoise" /> */}
        </div>
      </main>
      <FilmTexture />
    </div>
  );
}
