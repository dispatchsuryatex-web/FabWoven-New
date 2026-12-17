"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { REDUCED, onReady } from "@/lib/gsap";

type Props = {
  /** Called once the tape has swirled in and straightened into its band. */
  onSettled?: () => void;
  className?: string;
};

/**
 * Intro timing, in seconds after the preloader lifts. The tape first rests as
 * a folded sculpture, unfurls from its tail end (FOLD_AT for FOLD_FOR), and
 * meanwhile straightens into the band (SETTLE_AT for SETTLE_FOR).
 */
const FOLD_AT = 1.3;
const FOLD_FOR = 2.8;
const SETTLE_AT = 3.0;
const SETTLE_FOR = 2.1;

/* ------------------------------------------------------------------ */
/* Woven tape textures, drawn once on canvases                         */
/* ------------------------------------------------------------------ */

const TEX_W = 4096; // along the tape
const TEX_H = 320; // across the tape
const TILE_WIDTHS = TEX_W / TEX_H;
const RIB = 16; // px per lengthwise rib: about 20 ribs across the tape // tape widths of length covered by one texture tile

/** Seeded random so the weave is identical on every load. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Base woven-elastic look: heathered light grey with fine lengthwise ribs. */
function paintWeave(ctx: CanvasRenderingContext2D, seed: number) {
  const r = rng(seed);
  ctx.fillStyle = "#cbc7bd";
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Lengthwise ribs (the warp of the elastic), every 4px, alternating tone.
  for (let y = 0; y < TEX_H; y += RIB) {
    const shade = 0.6 + r() * 0.4;
    const g = ctx.createLinearGradient(0, y, 0, y + RIB);
    g.addColorStop(0, `rgba(80,72,58,${0.2 * shade})`);
    g.addColorStop(0.3, `rgba(255,255,250,${0.22 * shade})`);
    g.addColorStop(0.6, `rgba(255,255,250,${0.08 * shade})`);
    g.addColorStop(1, `rgba(80,72,58,${0.2 * shade})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, y, TEX_W, RIB);
  }
  // Heather: short flecks of lighter and darker yarn running along the length.
  for (let i = 0; i < 26000; i++) {
    const x = r() * TEX_W;
    const y = Math.floor(r() * (TEX_H / 2)) * 2;
    const len = 6 + r() * 30;
    const dark = r() < 0.5;
    ctx.fillStyle = dark ? `rgba(60,54,44,${0.06 + r() * 0.14})` : `rgba(255,253,247,${0.1 + r() * 0.25})`;
    ctx.fillRect(x, y, len, 1.4);
  }
  // Cross picks (the weft), very faint, every 3px.
  // Knit loops: a fine chevron stitch inside each rib.
  for (let y = 0; y < TEX_H; y += RIB) {
    for (let x = (y / RIB) % 2 ? 0 : 3; x < TEX_W; x += 6) {
      ctx.fillStyle = `rgba(40,36,30,${0.06 + r() * 0.05})`;
      ctx.fillRect(x, y + 2, 1.5, RIB - 4);
    }
  }
  // Selvedge: slightly denser, darker edges.
  const edge = ctx.createLinearGradient(0, 0, 0, TEX_H);
  edge.addColorStop(0, "rgba(60,54,44,0.35)");
  edge.addColorStop(0.035, "rgba(60,54,44,0)");
  edge.addColorStop(0.965, "rgba(60,54,44,0)");
  edge.addColorStop(1, "rgba(60,54,44,0.35)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
}

/** Small woven mark printed before the word, like the label on real elastic. */
function paintMark(ctx: CanvasRenderingContext2D, x: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(x, cy - s / 2);
  ctx.fillStyle = "#121210";
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = "#cbc7bd";
  const b = s / 7;
  // Interlaced over/under squares: a tiny weave.
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) ctx.fillRect(b + i * 2 * b, b + j * 2 * b, b, b);
  ctx.restore();
}

/**
 * Where the printed wordmark (mark + word) is centred along the texture,
 * as a fraction of the tile. It repeats every half tile. Updated whenever
 * the print is painted, since the real font changes the word's width.
 */
let logoU = 0.25;

/** The brand logo (woven mark + Fabwoven), horizontal lockup. */
const LOGO_SRC = "/images/brand/fabwoven-logo-horizontal.svg";

function makeFrontTexture(logo?: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  const ctx = c.getContext("2d")!;
  paintWeave(ctx, 7);

  // Printed wordmark, repeated twice per tile.
  const ink = document.createElement("canvas");
  ink.width = TEX_W;
  ink.height = TEX_H;
  const ictx = ink.getContext("2d")!;
  ictx.fillStyle = "#121210";
  ictx.textBaseline = "middle";
  ictx.font = `800 ${TEX_H * 0.52}px "Bricolage Grotesque Variable", "Bricolage Grotesque", "Arial Black", sans-serif`;
  const word = "fabwoven";
  const wordW = ictx.measureText(word).width;
  // The real logo once it has loaded; until then a drawn stand-in.
  const logoH = TEX_H * 0.5;
  const logoW = logo ? (logoH * logo.naturalWidth) / Math.max(1, logo.naturalHeight) : 0;
  logoU = logo
    ? (TEX_W * 0.08 + logoW / 2) / TEX_W
    : (TEX_W * 0.08 + (TEX_H * 0.5 + wordW) / 2) / TEX_W;
  for (let k = 0; k < 2 && logo; k++) {
    const x0 = k * (TEX_W / 2) + TEX_W * 0.08;
    ictx.drawImage(logo, x0, (TEX_H - logoH) / 2, logoW, logoH);
  }
  for (let k = 0; k < 2 && !logo; k++) {
    const x0 = k * (TEX_W / 2) + TEX_W * 0.08;
    paintMark(ictx, x0, TEX_H * 0.5, TEX_H * 0.34);
    ictx.fillText(word, x0 + TEX_H * 0.5, TEX_H * 0.53);
    // Small registered line under the word, like a care label.
    ictx.font = `600 ${TEX_H * 0.09}px "Figtree Variable", "Figtree", Arial, sans-serif`;
    ictx.fillText("UPCYCLED · WOVEN", x0 + TEX_H * 0.52, TEX_H * 0.86);
    ictx.font = `800 ${TEX_H * 0.52}px "Bricolage Grotesque Variable", "Bricolage Grotesque", "Arial Black", sans-serif`;
  }
  // Printing on a rib fabric is never perfect: knock out the ink where the
  // weave dips so the yarn shows through.
  ictx.globalCompositeOperation = "destination-out";
  const r = rng(99);
  for (let y = 0; y < TEX_H; y += RIB) {
    ictx.fillStyle = "rgba(0,0,0,0.22)";
    ictx.fillRect(0, y, TEX_W, 2);
    ictx.fillStyle = "rgba(0,0,0,0.1)";
    ictx.fillRect(0, y + RIB - 2, TEX_W, 2);
  }
  for (let i = 0; i < 6000; i++) {
    ictx.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.4})`;
    ictx.fillRect(r() * TEX_W, r() * TEX_H, 1 + r() * 3, 1);
  }
  ctx.globalAlpha = 0.97;
  ctx.drawImage(ink, 0, 0);
  ctx.globalAlpha = 1;
  return c;
}

function makeBackTexture(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  paintWeave(c.getContext("2d")!, 13);
  return c;
}

/** Height map for the rib relief, used as a bump map. */
function makeBump(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = TEX_H;
  const ctx = c.getContext("2d")!;
  const r = rng(3);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < TEX_H; y += RIB) {
    const g = ctx.createLinearGradient(0, y, 0, y + RIB);
    g.addColorStop(0, "#505050");
    g.addColorStop(0.45, "#f0f0f0");
    g.addColorStop(1, "#505050");
    ctx.fillStyle = g;
    ctx.fillRect(0, y, c.width, RIB);
    for (let x = (y / RIB) % 2 ? 0 : 3; x < c.width; x += 6) {
      ctx.fillStyle = `rgba(0,0,0,${0.18 + r() * 0.12})`;
      ctx.fillRect(x, y + 2, 1.5, RIB - 4);
    }
  }
  return c;
}

/* ------------------------------------------------------------------ */
/* Tape path                                                           */
/* ------------------------------------------------------------------ */

const SEG = 520; // segments along the tape
const TAPE_W = 1.85; // tape width in world units

const smoothstep = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

/**
 * Point on the tape's centre line for t in 0..1. While `settle` is 0 the tape
 * is a long S-sweep that enters lower left and leaves top right; as `settle`
 * goes to 1 it straightens into a flat band across the middle of the page.
 */
function centre(t: number, time: number, settle: number, out: THREE.Vector3) {
  const a = t * Math.PI * 2;
  const x = -18 + t * 36;
  const sy =
    -4.6 + t * 7.6 + Math.sin(a * 1.05 - 0.4) * 2.6 + Math.sin(a * 2.1 + time * 0.35) * 0.35 + Math.sin(time * 0.6 + t * 4) * 0.18;
  const sz = Math.sin(a * 1.3 + 0.8) * 2.2 + Math.cos(a * 0.7 + time * 0.25) * 0.6;
  // Settled: nearly straight, with a faint breathing ripple so it still feels like fabric.
  const fy = Math.sin(t * 5 + time * 0.7) * 0.06;
  const fz = Math.sin(t * 3.2 - time * 0.5) * 0.25;
  return out.set(x, sy + (fy - sy) * settle, sz + (fz - sz) * settle);
}

/**
 * The folded sculpture, traced from the reference composition.
 *
 * It is one continuous ribbon whose width (W0) points mostly at the viewer,
 * a little right and down: its loops read as rings seen end-on (the big curl
 * on the left with its hole, the loops on the right), and its pleats stack
 * one behind another. The tail twists to face the viewer and swings forward.
 *
 * Points are given where they appear on screen, in pixels of a 1300 x 838
 * reference frame, with `c` setting depth along W0 (to keep crossing strands
 * apart). An optional width direction overrides W0 (the tip and the tail);
 * an optional `z` sets depth directly.
 */
const W0 = new THREE.Vector3(0.42, -0.32, 0.85).normalize();
const CAM_Z = 26;
const REF = { cx: 740, cy: 452, px: 68, drop: 0.35 };
/** How much wider the tape is drawn while folded. */
const FOLD_WIDE = 0;
type SP = { x: number; y: number; c?: number; z?: number; w?: [number, number, number] };
const SCULPT_PATH: SP[] = [
  // Tip, low on the left, turned almost edge-on so it tapers to a point.
  { x: 262, y: 812, w: [0.22, -0.1, 0.97] },
  { x: 244, y: 720 },
  // Up the left side of the big curl, over its top, down past the hole.
  { x: 224, y: 610, w: [0.6, -0.3, 0.74] },
  { x: 211, y: 495, w: [0.7, -0.35, 0.62] },
  { x: 211, y: 395, w: [0.7, -0.4, 0.6] },
  { x: 221, y: 310, w: [0.65, -0.45, 0.62] },
  { x: 248, y: 252, w: [0.55, -0.45, 0.7] },
  { x: 290, y: 230 },
  { x: 336, y: 246 },
  // Past the hole, gathering into the waist, then sweeping down-left.
  { x: 372, y: 300 },
  { x: 405, y: 370 },
  { x: 425, y: 450 },
  { x: 410, y: 540 },
  { x: 372, y: 625 },
  { x: 335, y: 690 },
  { x: 318, y: 722 },
  { x: 350, y: 738 },
  // Pleat 1: up through the waist to a crown high on the left.
  { x: 395, y: 700 },
  { x: 430, y: 610 },
  { x: 450, y: 520 },
  { x: 455, y: 440 },
  { x: 440, y: 350 },
  { x: 412, y: 262 },
  { x: 382, y: 198 },
  { x: 366, y: 162 },
  { x: 398, y: 160 },
  { x: 438, y: 200 },
  // Down again, to a narrow fold at the bottom.
  { x: 466, y: 268 },
  { x: 478, y: 360 },
  { x: 478, y: 450 },
  { x: 466, y: 560 },
  { x: 442, y: 660 },
  { x: 428, y: 720 },
  { x: 446, y: 732 },
  // Pleat 2: up to the tallest crown, broad and rounded.
  { x: 472, y: 660 },
  { x: 494, y: 540 },
  { x: 500, y: 450 },
  { x: 490, y: 330 },
  { x: 476, y: 205 },
  { x: 480, y: 122 },
  { x: 502, y: 92 },
  { x: 556, y: 104 },
  { x: 608, y: 158 },
  { x: 630, y: 215 },
  // Down through the waist into a U, and up its far side.
  { x: 614, y: 282 },
  { x: 574, y: 350 },
  { x: 548, y: 420 },
  { x: 540, y: 520 },
  { x: 560, y: 600 },
  { x: 600, y: 628 },
  { x: 640, y: 600 },
  { x: 652, y: 520 },
  { x: 652, y: 420 },
  // Round the tall loop on the right.
  { x: 660, y: 300 },
  { x: 690, y: 225 },
  { x: 730, y: 200 },
  { x: 770, y: 210 },
  { x: 792, y: 250 },
  { x: 795, y: 350 },
  { x: 772, y: 470 },
  { x: 742, y: 575 },
  { x: 718, y: 648 },
  { x: 718, y: 700, w: [0.3, -0.42, 0.86] },
  { x: 744, y: 728, w: [0.12, -0.5, 0.86] },
  // The tail: it twists to face the viewer and swings forward, widening.
  { x: 786, y: 722, z: -1.5, w: [0.1, -0.5, 0.86] },
  { x: 820, y: 668, z: -0.9, w: [0.2, -0.48, 0.85] },
  { x: 852, y: 548, z: -0.1, w: [0.22, -0.62, 0.75] },
  { x: 918, y: 458, z: 0.6, w: [0.3, -0.75, 0.59] },
  { x: 1004, y: 414, z: 0.9, w: [0.4, -0.8, 0.45] },
  { x: 1120, y: 392, z: 0.6, w: [0.5, -0.78, 0.37] },
  { x: 1310, y: 368, z: 0.1, w: [0.55, -0.76, 0.34] },
];
/** Where on the tail the one printed label sits (screen point). */
const LABEL_AT = { x: 975, y: 432 };

function makeSculpture() {
  const toWorld = (sx: number, sy: number) =>
    new THREE.Vector2((sx - REF.cx) / REF.px, -(sy - REF.cy) / REF.px - REF.drop);
  // Lift each screen point into 3D: on the plane across W0 (offset by c), or
  // at the given depth, corrected for perspective so it lands where drawn.
  const P = SCULPT_PATH.map((d) => {
    const sx = d.x;
    // The band hangs below its centre line: lift the lower folds to match.
    const sy = d.y > 560 ? d.y - (d.y - 560) * 0.24 : d.y;
    const s = toWorld(sx, sy);
    let z = 0;
    let x = s.x;
    let y = s.y;
    for (let k = 0; k < 6; k++) {
      const f = (CAM_Z - z) / CAM_Z;
      x = s.x * f;
      y = s.y * f;
      z = d.z ?? ((d.c ?? 0) - W0.x * x - W0.y * y) / W0.z;
    }
    return new THREE.Vector3(x, y, z);
  });
  const Wc = SCULPT_PATH.map((d) => (d.w ? new THREE.Vector3(...d.w).normalize() : W0.clone()));
  const curve = new THREE.CatmullRomCurve3(P, false, "centripetal");
  // The width direction follows its own smooth curve through the same knots.
  const wCurve = new THREE.CatmullRomCurve3(Wc, false, "catmullrom", 0.5);
  const pts: THREE.Vector3[] = [];
  const ws: THREE.Vector3[] = [];
  for (let i = 0; i <= SEG; i++) {
    const t = curve.getUtoTmapping(i / SEG, 0);
    pts.push(curve.getPoint(t));
    ws.push(wCurve.getPoint(t).normalize());
  }
  // The sample nearest the label point, and the tape length up to it.
  const L = toWorld(LABEL_AT.x, LABEL_AT.y);
  let labelI = 0;
  let best = Infinity;
  for (let i = 0; i <= SEG; i++) {
    const p = pts[i];
    const f = CAM_Z / (CAM_Z - p.z);
    const d = (p.x * f - L.x) ** 2 + (p.y * f - L.y) ** 2;
    if (d < best) {
      best = d;
      labelI = i;
    }
  }
  let len = 0;
  for (let i = 1; i <= labelI; i++) len += pts[i].distanceTo(pts[i - 1]);
  return { pts, ws, labelLen: len / (1 + FOLD_WIDE) };
}

/** Twist (radians) of the tape around its own length at t. */
function twistAt(t: number, time: number, settle: number) {
  // A soft half turn past the middle shows the plain back while it swirls in.
  const half = Math.PI / (1 + Math.exp(-(t - 0.62) * 16));
  const swirl = -0.35 + half * 0.85 + Math.sin(t * 6 + time * 0.5) * 0.12;
  const flat = Math.sin(t * 4 - time * 0.6) * 0.07;
  return swirl + (flat - swirl) * settle;
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

/**
 * Real-looking woven elastic tape printed with the Fabwoven wordmark,
 * rendered with three.js. Once the preloader lifts it swirls in along an
 * S-sweep, then straightens into a flat band across the page and keeps
 * feeding slowly along its length.
 */
export default function TapeCanvas({ onSettled, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const settledCb = useRef(onSettled);
  settledCb.current = onSettled;

  useEffect(() => {
    const canvas = ref.current!;
    const reduce = window.matchMedia(REDUCED).matches;
    let disposed = false;
    let raf = 0;
    let visible = true;
    let stopReady = () => {};

    // Clock. In development, window.__tapeAt pins it (seconds since the
    // intro started), so previews can be recorded frame by frame.
    const pinned = () =>
      process.env.NODE_ENV !== "production" ? (window as unknown as { __tapeAt?: number }).__tapeAt : undefined;
    let clockStart = -1;
    const clock = (now: number) => {
      const p = pinned();
      if (typeof p === "number") return p;
      return clockStart < 0 ? 0 : (now - clockStart) / 1000;
    };

    // Pointer: ripples that run along the tape from where the pointer
    // crosses it, and a soft lift of the tape toward the pointer.
    const T0 = 50; // the shape clock runs this far ahead of the elapsed clock
    type Ripple = { x: number; t0: number; amp: number };
    const ripples: Ripple[] = [];
    const pointer = { x: 0, y: 0, nx: 0, ny: 0, inside: false, lastX: 0, lastT: -1 };
    let hover = 0;
    let elNow = 0;
    let halfW = 12;
    let halfH = 7;
    const onPointer = (e: PointerEvent, tap: boolean) => {
      const r = canvas.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      pointer.inside = nx > -1 && nx < 1 && ny > -1 && ny < 1;
      if (!pointer.inside) return;
      pointer.nx = nx;
      pointer.ny = ny;
      pointer.x = nx * halfW;
      pointer.y = ny * halfH;
      const nearBand = Math.abs(pointer.y) < 2.6;
      const moved = Math.abs(pointer.x - pointer.lastX);
      const since = elNow - pointer.lastT;
      if (nearBand && (tap || moved > 1.1 || since > 0.6)) {
        const speed = pointer.lastT < 0 ? 0.4 : moved / Math.max(0.05, since);
        ripples.push({ x: pointer.x, t0: elNow + T0, amp: tap ? 0.7 : Math.min(0.6, 0.22 + speed * 0.03) });
        if (ripples.length > 8) ripples.shift();
        pointer.lastX = pointer.x;
        pointer.lastT = elNow;
      }
    };
    const onMove = (e: PointerEvent) => onPointer(e, false);
    const onDown = (e: PointerEvent) => onPointer(e, true);
    const onLeave = () => (pointer.inside = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    // Scroll: how far the hero has scrolled away (0 to 1), and how fast.
    const hero = canvas.closest("section") ?? canvas;
    let lastScroll = window.scrollY;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the hero still reads fine on the plain background.
    }
    // Small or touch screens: lighter rendering (lower resolution, no shadow).
    const light = window.matchMedia("(pointer: coarse), (max-width: 760px)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, light ? 1.25 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !light;
    renderer.shadowMap.type = THREE.VSMShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 26);

    // Light: soft sky fill, a warm key from the upper left that casts a shadow
    // on the page behind, and a cool rim from the right.
    const hemi = new THREE.HemisphereLight(0xffffff, 0xc4b8a2, 1.25);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff6e8, 2.3);
    key.position.set(-3, 5, 20);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 14;
    key.shadow.blurSamples = 16;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.06;
    const sc = key.shadow.camera as THREE.OrthographicCamera;
    sc.left = -22;
    sc.right = 22;
    sc.top = 12;
    sc.bottom = -12;
    sc.near = 1;
    sc.far = 40;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xe8f0ff, 0.6);
    rim.position.set(10, -2, 6);
    scene.add(rim);

    // The page itself, only there to catch the tape's shadow.
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.075 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), floorMat);
    floor.position.z = -4.6;
    floor.receiveShadow = true;
    scene.add(floor);

    // Textures.
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const tex = (c: HTMLCanvasElement, srgb: boolean) => {
      const t = new THREE.CanvasTexture(c);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.ClampToEdgeWrapping;
      t.anisotropy = maxAniso;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const backMap = tex(makeBackTexture(), true);
    const bumpMap = tex(makeBump(), false);
    bumpMap.repeat.set(TEX_W / 1024, 1);
    let frontMap = tex(makeFrontTexture(), true);

    const common = {
      bumpMap,
      bumpScale: 1.4,
      roughness: 0.92,
      metalness: 0,
      sheen: 0.6,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color(0xffffff),
    };
    const frontMat = new THREE.MeshPhysicalMaterial({ ...common, map: frontMap, side: THREE.FrontSide });
    const backMat = new THREE.MeshPhysicalMaterial({ ...common, map: backMap, side: THREE.BackSide });
    // Fade the print in and out along the tape: mix the printed map with the
    // plain weave by the per-vertex "ink" attribute.
    // Fade the print in and out along the tape: mix the printed map with the
    // plain weave by the per-vertex "ink" attribute. Folded, the tape is the
    // same woven band, printed only once, on its tail.
    frontMat.onBeforeCompile = (sh) => {
      sh.uniforms.plainMap = { value: backMap };
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float ink;\nvarying float vInk;")
        .replace("#include <uv_vertex>", "#include <uv_vertex>\nvInk = ink;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D plainMap;\nvarying float vInk;")
        .replace(
          "#include <map_fragment>",
          "#include <map_fragment>\ndiffuseColor.rgb = mix(texture2D(plainMap, vMapUv).rgb, diffuseColor.rgb, vInk);",
        );
    };

    // Repaint the print once the logo (and fonts) are in.
    const logoImg = new Image();
    logoImg.src = LOGO_SRC;
    Promise.all([logoImg.decode().catch(() => undefined), document.fonts?.ready]).then(() => {
      if (disposed) return;
      const next = tex(makeFrontTexture(logoImg.naturalWidth ? logoImg : undefined), true);
      frontMat.map = next;
      frontMat.needsUpdate = true;
      frontMap.dispose();
      frontMap = next;
    });

    // Ribbon geometry: 2 vertices across, SEG+1 along; rebuilt every frame.
    const geo = new THREE.BufferGeometry();
    const count = (SEG + 1) * 2;
    const pos = new Float32Array(count * 3);
    const nor = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    // How much of the print shows (0 = plain weave), so the folded sculpture
    // carries a single label on its tail rather than one on every fold.
    const ink = new Float32Array(count).fill(1);
    const idx: number[] = [];
    for (let i = 0; i < SEG; i++) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    geo.setIndex(idx);
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setAttribute("ink", new THREE.BufferAttribute(ink, 1));
    (geo.attributes.ink as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
    (geo.attributes.position as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
    (geo.attributes.normal as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
    (geo.attributes.uv as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40);

    const front = new THREE.Mesh(geo, frontMat);
    const back = new THREE.Mesh(geo, backMat);
    for (const m of [front, back]) {
      m.castShadow = true;
      // The folds shade one another (the floor shadow alone reads flat).
      m.receiveShadow = !light;
      m.frustumCulled = false;
      scene.add(m);
    }

    const C = Array.from({ length: SEG + 1 }, () => new THREE.Vector3());
    const T = new THREE.Vector3();
    const W = new THREE.Vector3();
    const N = new THREE.Vector3();
    const VIEW = new THREE.Vector3(0, 0, 1);
    const q = new THREE.Quaternion();

    const RIP = new Float32Array(SEG + 1);
    const { pts: SCULPT, ws: SCULPT_W, labelLen } = makeSculpture();
    const FOLD = new Float32Array(SEG + 1); // 1 = still folded at t
    const rot = new THREE.Matrix4();
    const tmp = new THREE.Vector3();
    const rotN = new THREE.Matrix4();
    const WT = new THREE.Vector3();
    // Unfurling treats the tape as a strip: at every point it blends how much
    // the tape bends and twists (folded shape vs band), then lays the strip
    // out again from the folded end. Each step is a small turn, so the tape
    // can never crease into a corner as a pleat opens against the band.
    const SP = Array.from({ length: SEG + 1 }, () => new THREE.Vector3());
    const RV = new Float32Array(SEG * 3); // blended turn per step
    const RB = new Float32Array(SEG * 3); // the same, spread out
    const RS = new Float32Array((SEG + 1) * 3); // running sum of RV
    const SOFTEN = 22; // steps a half-open pleat spreads its bend over
    const PU = Array.from({ length: SEG + 1 }, () => new THREE.Vector3());
    const WU = Array.from({ length: SEG + 1 }, () => new THREE.Vector3());
    const QB = Array.from({ length: SEG + 1 }, () => new THREE.Quaternion());
    const QS = Array.from({ length: SEG + 1 }, () => new THREE.Quaternion());
    const QU = Array.from({ length: SEG + 1 }, () => new THREE.Quaternion());
    const mb = new THREE.Matrix4();
    const fx = new THREE.Vector3();
    const fy = new THREE.Vector3();
    const fz = new THREE.Vector3();
    const va = new THREE.Vector3();
    const vb = new THREE.Vector3();
    const qa = new THREE.Quaternion();
    const qb = new THREE.Quaternion();
    const qi = new THREE.Quaternion();
    const qE = new THREE.Quaternion();
    const qR = new THREE.Quaternion();
    const pivot = new THREE.Vector3();
    const target = new THREE.Vector3();
    const terr = new THREE.Vector3();
    /** Frame (width, normal, along) of a curve at i, as a quaternion. */
    const frameAt = (pts: THREE.Vector3[], i: number, w: THREE.Vector3, out: THREE.Quaternion) => {
      fz.subVectors(pts[Math.min(SEG, i + 1)], pts[Math.max(0, i - 1)]).normalize();
      fx.copy(w).addScaledVector(fz, -w.dot(fz)).normalize();
      fy.crossVectors(fz, fx);
      mb.makeBasis(fx, fy, fz);
      out.setFromRotationMatrix(mb);
    };
    /** Rotation vector (axis * angle) of a unit quaternion, shortest way. */
    const logQ = (q: THREE.Quaternion, out: THREE.Vector3) => {
      const sg = q.w < 0 ? -1 : 1;
      const w = Math.min(1, q.w * sg);
      const ang = 2 * Math.acos(w);
      const sn = Math.sqrt(Math.max(0, 1 - w * w));
      if (sn < 1e-6) return out.set(q.x, q.y, q.z).multiplyScalar(2 * sg);
      return out.set(q.x, q.y, q.z).multiplyScalar((sg * ang) / sn);
    };
    const expQ = (v: THREE.Vector3, out: THREE.Quaternion) => {
      const ang = v.length();
      if (ang < 1e-8) return out.set(v.x / 2, v.y / 2, v.z / 2, 1).normalize();
      const sn = Math.sin(ang / 2) / ang;
      return out.set(v.x * sn, v.y * sn, v.z * sn, Math.cos(ang / 2));
    };
    const unfurl = (time: number, settle: number) => {
      // Frames of the band and of the folded shape all along the tape.
      for (let i = 0; i <= SEG; i++) {
        const t = i / SEG;
        fz.subVectors(C[Math.min(SEG, i + 1)], C[Math.max(0, i - 1)]).normalize();
        W.crossVectors(fz, VIEW).normalize();
        q.setFromAxisAngle(fz, twistAt(t, time, settle) + RIP[i]);
        W.applyQuaternion(q);
        frameAt(C, i, W, QB[i]);
        WT.copy(SCULPT_W[i]).applyMatrix4(rotN);
        frameAt(SP, i, WT, QS[i]);
      }
      // Bend and twist from i to i+1, in each curve's own frame, blended.
      for (let i = 0; i < SEG; i++) {
        const m = (FOLD[i] + FOLD[i + 1]) / 2;
        qi.copy(QB[i]).invert().multiply(QB[i + 1]);
        logQ(qi, va);
        qi.copy(QS[i]).invert().multiply(QS[i + 1]);
        logQ(qi, vb);
        va.lerp(vb, m);
        RV[i * 3] = va.x;
        RV[i * 3 + 1] = va.y;
        RV[i * 3 + 2] = va.z;
        RS[(i + 1) * 3] = RS[i * 3] + va.x;
        RS[(i + 1) * 3 + 1] = RS[i * 3 + 1] + va.y;
        RS[(i + 1) * 3 + 2] = RS[i * 3 + 2] + va.z;
      }
      // A pleat that is half open spreads its bend along the tape instead of
      // keeping it all in one tight turn, so it rounds off as it lets go.
      for (let i = 0; i < SEG; i++) {
        const m = (FOLD[i] + FOLD[i + 1]) / 2;
        // A fractional reach, so the spreading grows without steps.
        const rf = SOFTEN * 4 * m * (1 - m);
        const r0 = Math.floor(rf);
        const fr = rf - r0;
        for (let c = 0; c < 3; c++) RB[i * 3 + c] = 0;
        for (const [r, w] of [[r0, 1 - fr], [r0 + 1, fr]]) {
          const lo = Math.max(0, i - r);
          const hi = Math.min(SEG, i + r + 1);
          const n = hi - lo;
          for (let c = 0; c < 3; c++) RB[i * 3 + c] += (w * (RS[hi * 3 + c] - RS[lo * 3 + c])) / n;
        }
      }
      // Lay the strip out from the head, which stays folded longest.
      QU[0].copy(QB[0]).slerp(QS[0], FOLD[0]);
      PU[0].copy(C[0]).lerp(SP[0], FOLD[0]);
      for (let i = 0; i < SEG; i++) {
        const m = (FOLD[i] + FOLD[i + 1]) / 2;
        va.set(RB[i * 3], RB[i * 3 + 1], RB[i * 3 + 2]);
        expQ(va, qa);
        // The step itself, in each curve's own frame.
        qi.copy(QB[i]).invert();
        va.subVectors(C[i + 1], C[i]).applyQuaternion(qi);
        qi.copy(QS[i]).invert();
        vb.subVectors(SP[i + 1], SP[i]).applyQuaternion(qi);
        va.lerp(vb, m).applyQuaternion(QU[i]);
        PU[i + 1].copy(PU[i]).add(va);
        QU[i + 1].copy(QU[i]).multiply(qa).normalize();
      }
      // Bring the opened end onto its place, easing the correction in
      // through the stretch that is letting go.
      qb.copy(QB[SEG]).slerp(QS[SEG], FOLD[SEG]);
      qE.copy(qb).multiply(qi.copy(QU[SEG]).invert());
      target.copy(C[SEG]).lerp(SP[SEG], FOLD[SEG]);
      pivot.set(0, 0, 0);
      let ws = 0;
      for (let i = 0; i <= SEG; i++) {
        const w = FOLD[i] * (1 - FOLD[i]) + 1e-4;
        pivot.addScaledVector(PU[i], w);
        ws += w;
      }
      pivot.divideScalar(ws);
      terr.copy(PU[SEG]).sub(pivot).applyQuaternion(qE).add(pivot);
      terr.subVectors(target, terr);
      for (let i = 0; i <= SEG; i++) {
        const sv = smoothstep(1 - FOLD[i]);
        qR.identity().slerp(qE, sv);
        C[i].copy(PU[i]).sub(pivot).applyQuaternion(qR).add(pivot).addScaledVector(terr, sv);
        WU[i].set(1, 0, 0).applyQuaternion(QU[i]).applyQuaternion(qR);
      }
    };
    let fold = 1; // 1 = sculpture, 0 = unfurled
    let foldTurn = 0; // slow turn of the sculpture
    /**
     * `exit` 0 to 1 loosens the settled band back into waves as the hero is
     * scrolled away. Returns the arc length at the middle of the tape.
     */
    const build = (time: number, settle: number, feed: number, exit = 0) => {
      const calm = settle * (1 - exit);
      // Turning slowly as it rests, and further as it opens.
      rot.makeRotationFromEuler(new THREE.Euler(-0.12 * foldTurn, -0.55 * foldTurn, 0, "YXZ"));
      rotN.copy(rot);
      for (let i = 0; i <= SEG; i++) {
        const t = i / SEG;
        const p = centre(t, time, settle, C[i]);
        // Scrolled away: long soft waves travel along the loosened tape.
        if (exit > 0) {
          p.y += exit * (Math.sin(t * Math.PI * 2 * 2.2 - time * 0.9) * 1.6 + 0.4);
          p.z += exit * Math.sin(t * 7 + time * 0.5) * 1.5;
        }
        // Pointer ripples run outward from where they started and fade.
        let rip = 0;
        for (const r of ripples) {
          const age = time - r.t0;
          if (age < 0 || age > 4) continue;
          const d = Math.abs(p.x - r.x) - age * 5.5;
          rip += r.amp * Math.exp(-(d * d) / 0.9) * Math.exp(-age * 0.9);
        }
        // The tape lifts gently toward a pointer resting near it.
        const near = hover * Math.exp(-((p.x - pointer.x) ** 2) / 4);
        p.z += (rip * 1.3 + near * 0.7) * calm;
        p.y += (rip * 0.25 + near * (pointer.y - p.y) * 0.18) * calm;
        RIP[i] = (rip * 0.35 + exit * 0.8 * Math.sin(t * 8 - time * 0.7)) * settle;
        // The folded sculpture: it lets go from the tail end first, so the
        // tape unfurls along its length rather than morphing all at once.
        const g = 1 - fold;
        const mx = Math.min(1, Math.max(0, (g * 1.6 - (1 - t) * 0.6) / 0.9));
        const m = 1 - mx * mx * mx * (mx * (mx * 6 - 15) + 10);
        FOLD[i] = m;
        if (m > 0) {
          tmp.copy(SCULPT[i]);
          // A gentle breath through the folds.
          tmp.y += Math.sin(time * 0.8 + t * 9) * 0.04;
          tmp.applyMatrix4(rot);
          SP[i].copy(tmp);
        } else SP[i].copy(p);
      }
      if (FOLD[0] > 0) unfurl(time, settle);
      let arc = 0;
      let arcMid = 0;
      for (let i = 0; i <= SEG; i++) {
        const t = i / SEG;
        const a = C[Math.max(0, i - 1)];
        const b = C[Math.min(SEG, i + 1)];
        T.subVectors(b, a).normalize();
        // The folded tape reads wider, like a broad woven band seen in the round.
        const wide = 1 + FOLD_WIDE * FOLD[i];
        const hw = (TAPE_W / 2) * wide;
        // Measure along the tape in tape widths, so the print keeps its shape.
        if (i > 0) arc += C[i].distanceTo(C[i - 1]) / wide;
        if (i === SEG >> 1) arcMid = arc;
        // Width direction: in the screen plane, then rolled by the twist.
        W.crossVectors(T, VIEW).normalize();
        q.setFromAxisAngle(T, twistAt(t, time, settle) + RIP[i]);
        W.applyQuaternion(q);
        // In the sculpture the width follows the traced direction.
        if (FOLD[0] > 0) {
          W.copy(WU[i]).addScaledVector(T, -WU[i].dot(T)).normalize();
        }
        N.crossVectors(W, T).normalize();
        const k = i * 2;
        // While folded, only the label on the tail is printed.
        // Folded, only the print on the tail shows (the next repeats along
        // the tape stay blank); open, the band is printed all along.
        const label = 1 - smoothstep((Math.abs(arc - labelLen) / TAPE_W - 2.9) / 0.6);
        ink[k] = ink[k + 1] = Math.max(1 - FOLD[i], label);
        pos[k * 3] = C[i].x + W.x * hw;
        pos[k * 3 + 1] = C[i].y + W.y * hw;
        pos[k * 3 + 2] = C[i].z + W.z * hw;
        pos[k * 3 + 3] = C[i].x - W.x * hw;
        pos[k * 3 + 4] = C[i].y - W.y * hw;
        pos[k * 3 + 5] = C[i].z - W.z * hw;
        for (let j = 0; j < 2; j++) {
          nor[(k + j) * 3] = N.x;
          nor[(k + j) * 3 + 1] = N.y;
          nor[(k + j) * 3 + 2] = N.z;
        }
        // u runs along the tape in texture tiles; reading direction left to right.
        const u = arc / (TAPE_W * TILE_WIDTHS) - feed;
        uv[k * 2] = u;
        uv[k * 2 + 1] = 0;
        uv[k * 2 + 2] = u;
        uv[k * 2 + 3] = 1;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.normal.needsUpdate = true;
      geo.attributes.uv.needsUpdate = true;
      geo.attributes.ink.needsUpdate = true;
      return arcMid;
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Keep the whole sweep in frame on tall, narrow screens.
      camera.position.z = camera.aspect < 1 ? 26 + (1 - camera.aspect) * 22 : 26;
      camera.updateProjectionMatrix();
      // Size of the view at the tape's depth, to place the pointer on it.
      halfH = camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
      halfW = halfH * camera.aspect;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    if (reduce) {
      fold = 0;
      build(0, 1, 0);
      renderer.render(scene, camera);
      settledCb.current?.();
    } else {
      // Swirl in, then straighten into the band.
      let told = false;
      stopReady = onReady(() => (clockStart = performance.now()));
      // Start with one label on the sculpture's tail.
      let feed = labelLen / (TAPE_W * TILE_WIDTHS) - logoU;
      let lastEl = 0;
      let arcMid = 0;
      let still = 0; // seconds since the last scroll
      let exitS = 0;
      const easeOut = (x: number) => 1 - Math.pow(1 - x, 4);
      const L = TAPE_W * TILE_WIDTHS; // tape length covered by one texture tile
      let lastDraw = 0;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        const el = clock(now);
        const dt = Math.min(0.05, Math.max(0, el - lastEl));
        lastEl = el;
        elNow = el;
        if (!visible) return;
        const time = el + T0;
        const unfold = smoothstep((el - FOLD_AT) / FOLD_FOR);
        fold = 1 - unfold;
        // The sculpture turns slowly while it rests, and further as it opens.
        foldTurn = Math.min(1, el / FOLD_AT) * 0.15 + easeOut(unfold) * 0.85;
        const settle = smoothstep((el - SETTLE_AT) / SETTLE_FOR);
        if (!told && settle > 0.75) {
          told = true;
          settledCb.current?.();
        }

        // Scroll: the band loosens into waves as the hero scrolls away, and
        // the tape slides along with the scroll.
        const h = Math.max(1, hero.getBoundingClientRect().height);
        const sy = window.scrollY;
        const dScroll = sy - lastScroll;
        lastScroll = sy;
        const progress = Math.min(1, Math.max(0, sy / h));
        exitS += (smoothstep(progress / 0.55) - exitS) * Math.min(1, dt * 4);
        if (Math.abs(dScroll) > 0.5) still = 0;
        else still += dt;
        feed += (dScroll / h) * 0.9 * settle;

        // Pointer: lift toward it while it rests near the band.
        const wantHover = pointer.inside && Math.abs(pointer.y) < 2.6 ? 1 : 0;
        hover += (wantHover - hover) * Math.min(1, dt * 3);

        // Feed: the tape slides along its path while it swirls in. Once it has
        // settled (and the page is still), it glides to a stop with the
        // wordmark centred under the headline.
        const park = settle * smoothstep((still - 0.25) / 0.5) * (1 - exitS);
        const drift = dt * (0.03 + 0.12 * (1 - settle) * unfold);
        const base = arcMid / L - logoU;
        const target = base + 0.5 * Math.ceil((feed - base) / 0.5 - 0.02);
        feed += drift * (1 - park) + (target - feed) * Math.min(1, dt * 1.6) * park;

        arcMid = build(time, settle, feed, exitS * settle);
        floorMat.opacity = 0.075 * unfold - 0.035 * settle;
        // Folded: a lower fill and a key from high on the left, so the inner
        // faces of the folds fall into soft shade. Opening: the band's light.
        hemi.intensity = 0.8 + 0.45 * unfold;
        key.shadow.intensity = 0.78 + 0.22 * unfold;
        key.intensity = 2.9 - 0.6 * unfold;
        key.position.set(-11 + 8 * unfold, 10 - 5 * unfold, 14 + 6 * unfold);
        // A slow camera drift while it swirls; once settled, a faint tilt
        // toward the pointer.
        const swirl = (1 - settle) * unfold;
        camera.position.x = Math.sin(time * 0.15) * 0.6 * swirl + pointer.nx * 0.5 * hover * settle;
        camera.position.y = Math.cos(time * 0.12) * 0.4 * swirl + pointer.ny * 0.3 * hover * settle;
        camera.lookAt(0, 0, 0);
        // At rest (parked, no ripples, no hover, not scrolling) the motion is
        // a slow breath: 30 fps is plenty and halves the GPU work.
        const idle =
          settle > 0.999 && park > 0.98 && hover < 0.01 && exitS < 0.001 &&
          !ripples.some((r) => time - r.t0 < 4);
        if (idle && now - lastDraw < 31) return;
        lastDraw = now;
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      disposed = true;
      stopReady();
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
      geo.dispose();
      frontMat.dispose();
      backMat.dispose();
      frontMap.dispose();
      backMap.dispose();
      bumpMap.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
