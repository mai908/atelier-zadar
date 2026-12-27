import { Composition, registerRoot } from "remotion";
import { ZadarFilm } from "./Films";
import { FPS, filmFrames, films } from "./timelines.mjs";

function Root() {
  return films.map((film, index) => (
    <Composition
      key={film.id}
      id={film.id}
      component={ZadarFilm}
      defaultProps={{ index }}
      durationInFrames={filmFrames(film)}
      fps={FPS}
      width={1920}
      height={1080}
    />
  ));
}

registerRoot(Root);
