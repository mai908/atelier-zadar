import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame,
} from "remotion";
import { TRANSITION, beatFrame, filmFrames, films } from "./timelines.mjs";
import sizes from "./sizes.json";

type Camera = [number, number, number];
type Rect = [number, number, number, number];
type Item = { photo: string; rect?: Rect; from: Camera; to: Camera; delay?: number };
type Shot = {
  at: number; kind: string; enter: keyof typeof TRANSITION; photo?: string; after?: string;
  from?: Camera; to?: Camera; focus?: boolean; sweep?: boolean; ramp?: boolean; items?: Item[];
  tone?: string; label?: string; side?: string; chapter?: string[]; keepChapter?: boolean;
  caption?: string; start?: number; speed?: [number, number]; rect?: Rect; photoRect?: Rect;
};
type Film = (typeof films)[number];

const W = 1920, H = 1080;
const CHARCOAL = "#292624", IVORY = "#F5F2ED", COPPER = "#B87333", CHAMPAGNE = "#D9B78C", WALNUT = "#594034";
const SERIF = "Zadar Serif", SANS = "Zadar Sans";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const glide = Easing.bezier(0.3, 0.1, 0.35, 1);
const settle = Easing.bezier(0.16, 1, 0.3, 1);
const ramp = (frame: number, from: number, to: number, easing = settle) =>
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing });

function useFonts() {
  const [handle] = useState(() => delayRender("polices"));
  useEffect(() => {
    const faces = [
      new FontFace(SERIF, `url(${staticFile("fonts/font1.ttf")})`, { style: "italic", weight: "400" }),
      new FontFace(SERIF, `url(${staticFile("fonts/font2.ttf")})`, { style: "normal", weight: "400" }),
      new FontFace(SERIF, `url(${staticFile("fonts/font3.ttf")})`, { style: "normal", weight: "500" }),
      new FontFace(SANS, `url(${staticFile("fonts/font4.ttf")})`, { weight: "400" }),
      new FontFace(SANS, `url(${staticFile("fonts/font5.ttf")})`, { weight: "600" }),
    ];
    Promise.all(faces.map((face) => face.load())).then((loaded) => {
      loaded.forEach((face) => document.fonts.add(face));
      continueRender(handle);
    });
  }, [handle]);
}

/** Cadre une photographie comme une caméra : jamais étirée, toujours bord à bord. */
function CameraImage({ photo, from, to, progress, width, height, style }: {
  photo: string; from: Camera; to: Camera; progress: number; width: number; height: number; style?: CSSProperties;
}) {
  const [iw, ih] = (sizes as unknown as Record<string, [number, number]>)[photo];
  const mix = (index: number) => from[index] + (to[index] - from[index]) * progress;
  const span = Math.min(mix(2), (ih * width) / height / iw, 1);
  const scale = width / (span * iw);
  const halfX = span / 2, halfY = height / scale / ih / 2;
  const cx = Math.min(1 - halfX, Math.max(halfX, mix(0)));
  const cy = Math.min(1 - halfY, Math.max(halfY, mix(1)));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>
      <Img
        src={staticFile(`photos/${photo}.jpg`)}
        style={{
          position: "absolute", left: 0, top: 0, width: iw, height: ih, maxWidth: "none",
          transformOrigin: "0 0", willChange: "transform",
          transform: `translate3d(${width / 2 - cx * iw * scale}px, ${height / 2 - cy * ih * scale}px, 0) scale(${scale})`,
        }}
      />
    </div>
  );
}

function CopperLine({ x, y, length, progress, vertical }: {
  x: number; y: number; length: number; progress: number; vertical?: boolean;
}) {
  return (
    <div style={{
      position: "absolute", left: x, top: y, background: `linear-gradient(${vertical ? 180 : 90}deg, ${COPPER}, ${CHAMPAGNE})`,
      width: vertical ? 2 : length * progress, height: vertical ? length * progress : 2,
    }} />
  );
}

function Label({ children, progress, color, style }: { children: ReactNode; progress: number; color: string; style?: CSSProperties }) {
  return (
    <div style={{ position: "absolute", overflow: "hidden", color, ...style }}>
      <div style={{ transform: `translateY(${(1 - progress) * 110}%)`, opacity: progress }}>{children}</div>
    </div>
  );
}

function FullShot({ shot, local, length }: { shot: Shot; local: number; length: number }) {
  const linear = interpolate(local, [0, length], [0, 1], { extrapolateRight: "extend", extrapolateLeft: "clamp" });
  // Accélération sélective : départ vif, puis la caméra se pose.
  const progress = shot.ramp ? 0.72 * settle(Math.min(1, linear)) + 0.28 * linear : 0.35 * glide(Math.min(1, linear)) + 0.65 * linear;
  const pull = shot.focus ? 1 - ramp(local, 4, 40, Easing.inOut(Easing.cubic)) : 0;
  const sweep = interpolate(local, [length * 0.15, length * 0.95], [-40, 140], clamp);
  const camera = { photo: shot.photo!, from: shot.from!, to: shot.to!, progress, width: W, height: H };
  return (
    <AbsoluteFill style={{ background: CHARCOAL }}>
      <CameraImage {...camera} />
      {pull > 0.01 ? (
        <CameraImage {...camera} style={{
          filter: `blur(${pull * 16}px)`,
          maskImage: `radial-gradient(circle at 50% 46%, rgba(0,0,0,${pull}) 0%, #000 ${20 + (1 - pull) * 95}%)`,
          opacity: Math.min(1, pull * 3),
        }} />
      ) : null}
      {shot.sweep ? (
        <AbsoluteFill style={{
          mixBlendMode: "soft-light",
          background: `linear-gradient(108deg, transparent ${sweep - 26}%, rgba(255,236,205,.85) ${sweep}%, transparent ${sweep + 26}%)`,
        }} />
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 58%, rgba(30,26,24,.34) 118%)" }} />
    </AbsoluteFill>
  );
}

function PanelsShot({ shot, local, length }: { shot: Shot; local: number; length: number }) {
  const ivory = shot.tone === "ivory";
  const progress = local / length;
  const text = ivory ? WALNUT : CHAMPAGNE;
  const labelLeft = shot.side === "right" ? 1390 : 190;
  return (
    <AbsoluteFill style={{ background: ivory ? IVORY : CHARCOAL }}>
      {shot.label ? (
        <>
          <CopperLine x={labelLeft} y={250} length={110} progress={ramp(local, 10, 34)} />
          <Label progress={ramp(local, 14, 44)} color={text} style={{
            left: labelLeft, top: 274, padding: "0 12px 14px 0", fontFamily: SERIF, fontStyle: "italic", fontSize: 92, lineHeight: 1.1,
          }}>{shot.label}</Label>
        </>
      ) : null}
      {shot.items!.map((item, index) => {
        const [x, y, w, h] = item.rect!;
        const open = ramp(local, (item.delay ?? 0), (item.delay ?? 0) + 30);
        // Légère parallaxe : chaque cadre glisse à sa propre vitesse.
        const drift = (index % 2 ? -1 : 1) * (0.5 - progress) * (h >= H ? 0 : 16);
        return (
          <div key={index} style={{
            position: "absolute", left: x, top: y, width: w, height: h, transform: `translateY(${drift}px)`,
            clipPath: `inset(${(1 - open) * 100}% 0 0 0)`,
          }}>
            <CameraImage photo={item.photo} from={item.from} to={item.to} progress={progress} width={w} height={h} />
          </div>
        );
      })}
      {shot.items!.map((item, index) => {
        const [x, y, , h] = item.rect!;
        return h < H ? (
          <CopperLine key={index} vertical x={x - 18} y={y} length={h} progress={ramp(local, (item.delay ?? 0) + 4, (item.delay ?? 0) + 40)} />
        ) : null;
      })}
    </AbsoluteFill>
  );
}

function StripsShot({ shot, local, length }: { shot: Shot; local: number; length: number }) {
  const count = shot.items!.length, gap = 6, width = (W - gap * (count - 1)) / count;
  return (
    <AbsoluteFill style={{ background: CHARCOAL }}>
      {shot.items!.map((item, index) => {
        // Une bande par battement.
        const open = ramp(local, index * 10, index * 10 + 14);
        return (
          <div key={index} style={{
            position: "absolute", left: index * (width + gap), top: 0, width, height: H,
            clipPath: index % 2 ? `inset(0 0 ${(1 - open) * 100}% 0)` : `inset(${(1 - open) * 100}% 0 0 0)`,
          }}>
            <CameraImage photo={item.photo} from={item.from} to={item.to} progress={local / length} width={width} height={H} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

function WipeShot({ shot, local, length }: { shot: Shot; local: number; length: number }) {
  const wipe = interpolate(local, [length * 0.34, length * 0.7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const camera = { from: shot.from!, to: shot.to!, progress: local / length, width: W, height: H };
  return (
    <AbsoluteFill style={{ background: CHARCOAL }}>
      <CameraImage photo={shot.photo!} {...camera} />
      <CameraImage photo={shot.after!} {...camera} style={{ clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }} />
      {wipe > 0 && wipe < 1 ? (
        <div style={{ position: "absolute", top: 0, bottom: 0, left: wipe * W - 2, width: 3, background: CHAMPAGNE, boxShadow: `0 0 38px 8px rgba(184,115,51,.55)` }} />
      ) : null}
      {shot.caption ? <LowerThird local={local} title={shot.caption} /> : null}
    </AbsoluteFill>
  );
}

/** Images de la vidéo réelle : vitesse modulée et fondu entre images pour un mouvement continu. */
function VideoShot({ shot, local, length }: { shot: Shot; local: number; length: number }) {
  const [x, y, w, h] = shot.rect!, [px, py, pw, ph] = shot.photoRect!;
  const [v0, v1] = shot.speed!;
  const t = Math.max(0, local);
  const travelled = v0 * t + ((v1 - v0) * t * t) / (2 * length);
  const position = (shot.start! - 8) * 30 + travelled;
  const base = Math.max(1, Math.min(959, Math.floor(position) + 1));
  const source = (index: number) => staticFile(`video/f${String(index).padStart(4, "0")}.jpg`);
  const cover: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };
  return (
    <AbsoluteFill style={{ background: CHARCOAL }}>
      <div style={{
        position: "absolute", left: px, top: py, width: pw, height: ph,
        clipPath: `inset(0 0 ${(1 - ramp(local, 8, 40)) * 100}% 0)`,
      }}>
        <CameraImage photo={shot.photo!} from={shot.from!} to={shot.to!} progress={local / length} width={pw} height={ph} />
      </div>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden" }}>
        <Img src={source(base)} style={cover} />
        <Img src={source(base + 1)} style={{ ...cover, opacity: position - Math.floor(position) }} />
      </div>
      <CopperLine vertical x={x < px ? x + w + 40 : x - 40} y={110} length={860} progress={ramp(local, 6, 44)} />
    </AbsoluteFill>
  );
}

function LowerThird({ local, title, eyebrow, number, still }: {
  local: number; title: string; eyebrow?: string; number?: string; still?: boolean;
}) {
  const at = still ? 200 : local;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(41,38,36,.78), rgba(41,38,36,0) 42%)", opacity: ramp(at, 2, 26) }} />
      <CopperLine x={130} y={eyebrow ? 838 : 918} length={96} progress={ramp(at, 8, 30)} />
      {eyebrow ? (
        <Label progress={ramp(at, 12, 36)} color={CHAMPAGNE} style={{
          left: 130, top: 860, fontFamily: SANS, fontWeight: 600, fontSize: 21, letterSpacing: "0.22em", textTransform: "uppercase",
        }}>{number} — {eyebrow}</Label>
      ) : null}
      <Label progress={ramp(at, 14, 42)} color={IVORY} style={{
        left: 127, top: eyebrow ? 888 : 936, padding: "0 16px 14px 3px", fontFamily: SERIF, fontStyle: "italic", fontSize: eyebrow ? 88 : 50, lineHeight: 1.12,
      }}>{title}</Label>
    </AbsoluteFill>
  );
}

function Logo({ size, reveal, light }: { size: number; reveal: number; light: number }) {
  const url = `url(${staticFile("logo.png")})`;
  const edge = reveal * 118;
  return (
    <div style={{
      position: "relative", width: size, height: size * (1247 / 1261),
      maskImage: `radial-gradient(circle at 50% 50%, #000 ${edge - 18}%, transparent ${edge}%)`,
    }}>
      <Img src={staticFile("logo.png")} style={{ width: "100%", height: "100%", display: "block" }} />
      <div style={{
        position: "absolute", inset: 0, mixBlendMode: "screen", maskImage: url, maskSize: "100% 100%",
        background: `linear-gradient(112deg, transparent ${light - 16}%, rgba(255,226,180,.62) ${light}%, transparent ${light + 16}%)`,
      }} />
    </div>
  );
}

function BrandGround({ local, glow }: { local: number; glow: number }) {
  return (
    <AbsoluteFill style={{ background: CHARCOAL }}>
      <AbsoluteFill style={{
        opacity: glow,
        background: `radial-gradient(ellipse 52% 60% at ${42 + local * 0.09}% 44%, rgba(184,115,51,.30), rgba(184,115,51,0) 70%)`,
      }} />
    </AbsoluteFill>
  );
}

export function Intro({ local, length }: { local: number; length: number }) {
  return (
    <AbsoluteFill>
      <BrandGround local={local} glow={ramp(local, 0, 30)} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${0.965 + 0.035 * (local / length)})` }}>
        <Logo size={760} reveal={ramp(local, 2, 34, Easing.inOut(Easing.cubic))} light={interpolate(local, [14, length + 6], [-20, 125], clamp)} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export function Outro({ local }: { local: number }) {
  return (
    <AbsoluteFill>
      <BrandGround local={local} glow={ramp(local, 0, 40)} />
      <div style={{ position: "absolute", left: (W - 540) / 2, top: 96 }}>
        <Logo size={540} reveal={ramp(local, 6, 44, Easing.inOut(Easing.cubic))} light={interpolate(local, [26, 96], [-20, 125], clamp)} />
      </div>
      <Label progress={ramp(local, 30, 60)} color={IVORY} style={{
        left: 0, width: W, top: 690, textAlign: "center", fontFamily: SERIF, fontWeight: 500, fontSize: 84, letterSpacing: "0.2em", textIndent: "0.2em", lineHeight: 1.15,
      }}>ATELIER ZADAR</Label>
      <CopperLine x={W / 2 - 150 * ramp(local, 38, 70)} y={812} length={300} progress={ramp(local, 38, 70)} />
      <Label progress={ramp(local, 44, 74)} color={CHAMPAGNE} style={{
        left: 0, width: W, top: 842, textAlign: "center", fontFamily: SANS, fontSize: 27, letterSpacing: "0.13em", lineHeight: 1.4,
      }}>Menuiserie • Rénovation • Construction</Label>
      <Label progress={ramp(local, 54, 84)} color={IVORY} style={{
        left: 0, width: W, top: 902, textAlign: "center", fontFamily: SANS, fontSize: 25, letterSpacing: "0.09em", lineHeight: 1.4,
      }}>www.atelierzadar.fr</Label>
    </AbsoluteFill>
  );
}

function Enter({ kind, local, children }: { kind: Shot["enter"]; local: number; children: ReactNode }) {
  const duration = TRANSITION[kind];
  if (kind === "cut" || local >= duration) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = Math.max(0, local / duration);
  if (kind === "line") {
    const eased = Easing.inOut(Easing.cubic)(p);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `inset(0 ${(1 - eased) * 100}% 0 0)` }}>{children}</AbsoluteFill>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: eased * W - 2, width: 3, background: CHAMPAGNE, boxShadow: "0 0 34px 6px rgba(184,115,51,.5)" }} />
      </AbsoluteFill>
    );
  }
  if (kind === "whip") {
    // Flou de bougé directionnel, sans déformer l'image.
    const eased = settle(p), blur = (1 - p) * 46;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <filter id="bouge" x="-10%" width="120%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter>
        </svg>
        <AbsoluteFill style={{ transform: `translateX(${(1 - eased) * 100}%)`, filter: "url(#bouge)" }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const opacity = Easing.inOut(Easing.quad)(p);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>
      {kind === "light" ? (
        <AbsoluteFill style={{
          opacity: Math.sin(p * Math.PI) * 0.5, mixBlendMode: "screen",
          background: `radial-gradient(ellipse 60% 90% at ${15 + p * 70}% 45%, rgba(217,183,140,.75), transparent 72%)`,
        }} />
      ) : null}
    </AbsoluteFill>
  );
}

const renderers: Record<string, typeof FullShot> = {
  full: FullShot, panels: PanelsShot, strips: StripsShot, wipe: WipeShot, video: VideoShot,
};

export function ZadarFilm({ index, clean = false }: { index: number; clean?: boolean }) {
  useFonts();
  const frame = useCurrentFrame();
  const film: Film = films[index];
  const total = filmFrames(film);
  // « clean » : image sans texte incrusté, pour les affiches.
  const shots = (film.shots as unknown as Shot[]).map((shot) =>
    clean ? { ...shot, chapter: undefined, caption: undefined, label: undefined } : shot);
  const introEnd = beatFrame(film, film.intro), outroStart = beatFrame(film, film.outro);

  return (
    <AbsoluteFill style={{ background: CHARCOAL }}>
      {frame < introEnd + 24 ? <Intro local={frame} length={introEnd} /> : null}
      {shots.map((shot, i) => {
        const start = beatFrame(film, shot.at);
        const next = shots[i + 1];
        const end = next ? beatFrame(film, next.at) : outroStart;
        // Le plan sortant reste sous la transition du suivant.
        const tail = next ? TRANSITION[next.enter] : 26;
        if (frame < start || frame >= end + tail) return null;
        const Shot = renderers[shot.kind];
        const local = frame - start;
        return (
          <Enter key={i} kind={shot.enter} local={local}>
            <Shot shot={shot} local={local} length={end - start} />
            {shot.chapter ? (
              <LowerThird local={local} number={shot.chapter[0]} title={shot.chapter[1]} eyebrow={shot.chapter[2]} still={shot.keepChapter} />
            ) : null}
          </Enter>
        );
      })}
      {frame >= outroStart ? (
        <AbsoluteFill style={{ opacity: ramp(frame, outroStart, outroStart + 26, Easing.inOut(Easing.quad)) }}>
          <Outro local={frame - outroStart} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{
        background: "#1c1917",
        opacity: Math.max(1 - ramp(frame, 0, 10, Easing.linear), ramp(frame, total - 16, total - 1, Easing.linear)),
      }} />
    </AbsoluteFill>
  );
}
