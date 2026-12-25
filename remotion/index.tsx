import { Composition, registerRoot, type AnyZodObject } from "remotion";
import { ZadarFilm, type ZadarFilmProps } from "./Film";

const durations = [30, 45, 60] as const;
const formats = [
  { id: "landscape", width: 1920, height: 1080 },
  { id: "portrait", width: 1080, height: 1920 },
] as const;

const defaultProps = {
  media: [],
  voicePath: "",
  musicPath: "",
  voiceDurationInFrames: 0,
  voiceVolume: 0.9,
  musicVolume: 0.55,
  logoPath: "",
  projectName: "ZADAR",
  style: "luxury" as const,
};

function RemotionRoot() {
  return (
    <>
      {durations.flatMap((seconds) =>
        formats.map((format) => (
          <Composition<AnyZodObject, ZadarFilmProps>
            key={`${seconds}-${format.id}`}
            id={`Zadar-${seconds}-${format.id}`}
            component={ZadarFilm}
            durationInFrames={seconds * 30}
            fps={30}
            width={format.width}
            height={format.height}
            defaultProps={{ ...defaultProps, durationInFrames: seconds * 30 }}
          />
        )),
      )}
      {formats.map((format) => (
        <Composition<AnyZodObject, ZadarFilmProps>
          key={`dynamic-${format.id}`}
          id={`Zadar-dynamic-${format.id}`}
          component={ZadarFilm}
          durationInFrames={30 * 30}
          fps={30}
          width={format.width}
          height={format.height}
          defaultProps={{ ...defaultProps, durationInFrames: 30 * 30 }}
          calculateMetadata={({ props }) => ({
            durationInFrames: props.durationInFrames,
          })}
        />
      ))}
    </>
  );
}

registerRoot(RemotionRoot);
