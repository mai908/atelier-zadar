import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Loop,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from "remotion";
import type { FilmMedia, FilmStyle, MediaStage } from "../lib/media-types";

export type ZadarFilmProps = {
  media: FilmMedia[];
  voicePath: string;
  musicPath: string;
  voiceDurationInFrames: number;
  voiceVolume: number;
  musicVolume: number;
  logoPath: string;
  projectName: string;
  style: FilmStyle;
  durationInFrames: number;
};

const stageBeats: Record<MediaStage, { eyebrow: string; title: string }> = {
  unclassified: { eyebrow: "LE PROJET", title: "Le sens du détail." },
  before: { eyebrow: "ÉTAT INITIAL", title: "Un lieu, une histoire." },
  preparation: { eyebrow: "PRÉPARATION", title: "Tout commence par une intention." },
  workshop: { eyebrow: "À L’ATELIER", title: "La matière prend forme." },
  assembly: { eyebrow: "ASSEMBLAGE", title: "La précision du geste." },
  installation: { eyebrow: "INSTALLATION", title: "Trouver sa juste place." },
  "technical-detail": { eyebrow: "DÉTAIL TECHNIQUE", title: "Soigner l’essentiel." },
  finishing: { eyebrow: "FINITION", title: "La matière révélée." },
  after: { eyebrow: "RÉSULTAT", title: "Un espace transformé." },
};

const accents: Record<FilmStyle, string> = {
  luxury: "#d5a878",
  artisan: "#c98f59",
  transformation: "#dbb180",
  editorial: "#d4a36f",
};

function ArchitecturalMark({ index }: { index: number }) {
  const frame = useCurrentFrame();
  const shift = interpolate(frame, [0, 150], [0, index % 2 === 0 ? 14 : -14], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 560"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity: 0.38,
        transform: `translateX(${shift}px)`,
        pointerEvents: "none",
      }}
    >
      <path d="M92 82h130M92 82v86M908 82H778M908 82v86M92 478h130M92 478v-86M908 478H778M908 478v-86" />
      <path d="M112 440H888M178 108v278m-8 0h16m-16-278h16M823 108v278m-8 0h16m-16-278h16" />
      <circle cx="500" cy="82" r="3" />
      <circle cx="500" cy="478" r="3" />
    </svg>
  );
}

function SceneImage({
  src,
  kind,
  sceneDuration,
  index,
}: {
  src: string;
  kind: FilmMedia["kind"];
  sceneDuration: number;
  index: number;
}) {
  const pattern = index % 4;
  const frame = useCurrentFrame();
  const progress = frame / Math.max(sceneDuration, 1);
  const startScale = [1.035, 1.105, 1.045, 1.08][pattern];
  const endScale = [1.105, 1.025, 1.09, 1.035][pattern];
  const scale = interpolate(progress, [0, 1], [startScale, endScale], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const horizontal = interpolate(
    progress,
    [0, 1],
    [pattern % 2 ? 1.7 : -1.7, pattern % 2 ? -1.7 : 1.7],
    { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) },
  );
  const vertical = interpolate(
    progress,
    [0, 1],
    [pattern === 2 ? 1 : -0.8, pattern === 2 ? -1 : 0.8],
    { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) },
  );
  const style = {
    width: "100%",
    height: "100%",
    objectFit: "cover" as const,
    transform: `scale(${scale}) translate3d(${horizontal}%, ${vertical}%, 0)`,
    filter: "saturate(.91) contrast(1.025)",
  };

  return kind === "video" ? (
    <Loop durationInFrames={sceneDuration}>
      <OffthreadVideo src={staticFile(src)} muted style={style} />
    </Loop>
  ) : (
    <Img src={staticFile(src)} style={style} />
  );
}

function FilmScene({
  media,
  index,
  sceneDuration,
  totalDuration,
  logoPath,
  projectName,
  style,
}: {
  media: FilmMedia;
  index: number;
  sceneDuration: number;
  totalDuration: number;
  logoPath: string;
  projectName: string;
  style: FilmStyle;
}) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const motion = frame / Math.max(sceneDuration, 1);
  const entrance = spring({ frame, fps, config: { damping: 24, mass: 0.8, stiffness: 72 } });
  const beat = stageBeats[media.stage];
  const accent = accents[style];
  const isEndCard = index === totalDuration - 1;
  const titleSize = width * (height > width ? 0.081 : 0.071);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#171513" }}>
      {media.comparePath ? (
        <AbsoluteFill style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
          <div style={{ position: "relative", overflow: "hidden" }}>
            <SceneImage src={media.path} kind={media.kind} sceneDuration={sceneDuration} index={index} />
            <span style={compareLabel(width, height)}>AVANT</span>
          </div>
          <div style={{ position: "relative", overflow: "hidden" }}>
            <SceneImage src={media.comparePath} kind="image" sceneDuration={sceneDuration} index={index + 1} />
            <span style={compareLabel(width, height)}>APRÈS</span>
          </div>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              bottom: 0,
              width: 1,
              background: "rgba(242,237,228,.8)",
              boxShadow: "0 0 14px rgba(0,0,0,.5)",
            }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ inset: "-4%" }}>
          <SceneImage src={media.path} kind={media.kind} sceneDuration={sceneDuration} index={index} />
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(18,16,14,.74) 0%, rgba(18,16,14,.28) 48%, rgba(18,16,14,.06) 100%), linear-gradient(0deg, rgba(18,16,14,.62), transparent 46%)",
        }}
      />
      {style === "editorial" || style === "transformation" ? (
        <AbsoluteFill
          style={{
            color: accent,
            fill: "none",
            stroke: accent,
            strokeWidth: 0.75,
          }}
        >
          <ArchitecturalMark index={index} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 78% 16%, rgba(213,150,87,.13), transparent 36%), linear-gradient(120deg, transparent 57%, rgba(225,183,133,.06) 57.15%, transparent 57.45%)",
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: width * 0.115,
          top: height * 0.2,
          maxWidth: width * 0.66,
          opacity: entrance,
          transform: `translateY(${(1 - entrance) * 22}px)`,
        }}
      >
        <div
          style={{
            color: accent,
            fontFamily: "Arial, sans-serif",
            fontSize: Math.max(12, width * 0.009),
            letterSpacing: style === "editorial" ? "0.32em" : "0.24em",
            fontWeight: 600,
            marginBottom: height * 0.025,
          }}
        >
          {beat.eyebrow}
        </div>
        <div
          style={{
            color: "#f7f1e8",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: titleSize,
            letterSpacing: "-0.045em",
            lineHeight: 1.04,
            maxWidth: width * 0.62,
            textShadow: "0 5px 35px rgba(0,0,0,.24)",
          }}
        >
          {beat.title}
        </div>
        <div
          style={{
            width: width * 0.055,
            height: 1,
            background: accent,
            marginTop: height * 0.045,
            transform: `scaleX(${interpolate(frame, [0, 30], [0, 1], {
              extrapolateRight: "clamp",
            })})`,
            transformOrigin: "left",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: width * 0.115,
          bottom: height * 0.085,
          display: "flex",
          alignItems: "center",
          gap: 18,
          color: "rgba(247,241,232,.76)",
          fontFamily: "Arial, sans-serif",
          fontSize: Math.max(10, width * 0.0065),
          letterSpacing: "0.16em",
        }}
      >
        <span>{String(index + 1).padStart(2, "0")}</span>
        <span style={{ width: width * 0.045, height: 1, background: "rgba(247,241,232,.4)" }} />
        <span>{projectName.toLocaleUpperCase("fr")}</span>
      </div>
      {isEndCard && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            background: "rgba(20,18,16,.22)",
            opacity: interpolate(frame, [sceneDuration * 0.52, sceneDuration * 0.83], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <div
            style={{
              width: width * (height > width ? 0.49 : 0.29),
              aspectRatio: "1",
              background: "#f6f1e7",
              boxShadow: "0 22px 80px rgba(0,0,0,.3)",
              padding: "2.5%",
            }}
          >
            <Img
              src={staticFile(logoPath)}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
        </AbsoluteFill>
      )}
      <div
        style={{
          position: "absolute",
          left: "9.2%",
          right: "9.2%",
          bottom: "4.1%",
          height: 1,
          background: "rgba(247,241,232,.22)",
        }}
      >
        <div
          style={{
            width: `${((index + motion) / totalDuration) * 100}%`,
            height: 1,
            background: accent,
          }}
        />
      </div>
    </AbsoluteFill>
  );
}

function compareLabel(width: number, height: number) {
  return {
    position: "absolute" as const,
    top: height * 0.07,
    left: width * 0.035,
    padding: `${Math.max(7, height * 0.009)}px ${Math.max(9, width * 0.01)}px`,
    border: "1px solid rgba(242,237,228,.5)",
    color: "#f7f1e8",
    background: "rgba(23,21,19,.65)",
    fontFamily: "Arial, sans-serif",
    fontSize: Math.max(10, width * 0.008),
    letterSpacing: "0.18em",
  };
}

export function ZadarFilm({
  media,
  voicePath,
  musicPath,
  voiceDurationInFrames,
  voiceVolume,
  musicVolume,
  logoPath,
  projectName,
  style,
}: ZadarFilmProps) {
  const { durationInFrames } = useVideoConfig();
  const sceneDuration = Math.ceil(durationInFrames / Math.max(media.length, 1));
  const audioSource = (source: string) => source.startsWith("/") ? source : staticFile(source);

  return (
    <AbsoluteFill style={{ backgroundColor: "#171513" }}>
      {media.map((item, index) => {
        const from = index * sceneDuration;
        const duration = Math.min(sceneDuration, durationInFrames - from);
        if (duration <= 0) return null;

        return (
          <Sequence key={`${item.path}-${index}`} from={from} durationInFrames={duration}>
            <FilmScene
              media={item}
              index={index}
              sceneDuration={duration}
              totalDuration={media.length}
              logoPath={logoPath}
              projectName={projectName}
              style={style}
            />
          </Sequence>
        );
      })}
      {voicePath && voiceVolume > 0 && (
        <Audio
          src={audioSource(voicePath)}
          volume={(frame) =>
            voiceVolume *
            interpolate(frame, [Math.max(0, voiceDurationInFrames - 24), voiceDurationInFrames], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      )}
      {musicPath && musicVolume > 0 && (
        <Audio
          src={audioSource(musicPath)}
          volume={(frame) => {
            const duck = frame < voiceDurationInFrames ? 0.2 : 0.72;
            const fadeOut = interpolate(frame, [durationInFrames - 45, durationInFrames], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return musicVolume * duck * fadeOut;
          }}
        />
      )}
    </AbsoluteFill>
  );
}
