import FilmTexture from "./film-texture";
import HomeViews from "./home-views";

export default function Home() {
  return (
    <div className="relative isolate flex min-h-svh w-full justify-center overflow-hidden bg-night-sky">
      <main className="flex w-full max-w-md flex-col gap-2 px-6 py-12 very-short:py-6">
        <HomeViews />
      </main>
      <FilmTexture />
    </div>
  );
}
