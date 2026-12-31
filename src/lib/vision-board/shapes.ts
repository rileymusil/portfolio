import { seeded } from "@/lib/vision-board/random";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export type ShapeId =
  | "rect"
  | "rounded"
  | "circle"
  | "heart"
  | "star"
  | "arch"
  | "scallop"
  | "burst"
  | "torn"
  | "lasso";

export interface ShapeDef {
  id: ShapeId;
  label: string;
  /* Shapes that look wrong stretched start locked to a square. */
  even: boolean;
}

export const SHAPES: ShapeDef[] = [
  { id: "rect", label: "Rectangle", even: false },
  { id: "torn", label: "Torn paper", even: false },
  { id: "rounded", label: "Rounded", even: false },
  { id: "circle", label: "Circle", even: true },
  { id: "heart", label: "Heart", even: true },
  { id: "star", label: "Star", even: true },
  { id: "arch", label: "Arch", even: false },
  { id: "scallop", label: "Scallop", even: true },
  { id: "burst", label: "Burst", even: true },
  { id: "lasso", label: "Freehand", even: false },
];

function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/* A point given as fractions of the box. */
function at(box: Box, u: number, v: number): string {
  return `${n(box.x + u * box.w)} ${n(box.y + v * box.h)}`;
}

function polygon(points: Point[]): string {
  if (!points.length) {
    return "";
  }
  return `M ${points.map((p) => `${n(p.x)} ${n(p.y)}`).join(" L ")} Z`;
}

function radial(box: Box, count: number, radius: (i: number) => number) {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const points: Point[] = [];
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (i / count) * Math.PI * 2;
    const r = radius(i);
    points.push({
      x: cx + Math.cos(angle) * (box.w / 2) * r,
      y: cy + Math.sin(angle) * (box.h / 2) * r,
    });
  }
  return points;
}

function tornEdge(box: Box, seed: number): string {
  const random = seeded(seed);
  const depth = Math.min(box.w, box.h) * 0.035;
  const step = Math.max(6, Math.min(box.w, box.h) * 0.03);
  const corners: Point[] = [
    { x: box.x, y: box.y },
    { x: box.x + box.w, y: box.y },
    { x: box.x + box.w, y: box.y + box.h },
    { x: box.x, y: box.y + box.h },
  ];
  const points: Point[] = [];
  for (let side = 0; side < 4; side += 1) {
    const a = corners[side];
    const b = corners[(side + 1) % 4];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const count = Math.max(2, Math.round(length / step));
    /* Inward normal for a clockwise rectangle. */
    const nx = -(b.y - a.y) / length;
    const ny = (b.x - a.x) / length;
    for (let i = 0; i < count; i += 1) {
      const t = i / count;
      const inset = random() * depth;
      points.push({
        x: a.x + (b.x - a.x) * t + nx * inset,
        y: a.y + (b.y - a.y) * t + ny * inset,
      });
    }
  }
  return polygon(points);
}

function scallop(box: Box): string {
  const bumps = 14;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const rx = (box.w / 2) * 0.9;
  const ry = (box.h / 2) * 0.9;
  const point = (angle: number, scale: number) => ({
    x: cx + Math.cos(angle) * rx * scale,
    y: cy + Math.sin(angle) * ry * scale,
  });
  let d = "";
  for (let i = 0; i < bumps; i += 1) {
    const a0 = (i / bumps) * Math.PI * 2;
    const a1 = ((i + 1) / bumps) * Math.PI * 2;
    const mid = (a0 + a1) / 2;
    const start = point(a0, 1);
    const control = point(mid, 1.22);
    const end = point(a1, 1);
    if (i === 0) {
      d += `M ${n(start.x)} ${n(start.y)} `;
    }
    d += `Q ${n(control.x)} ${n(control.y)} ${n(end.x)} ${n(end.y)} `;
  }
  return `${d}Z`;
}

/* An SVG path for the shape filling the box. The same string draws the outline
   in the cutter and clips the photo on a canvas, so the cut matches the
   preview. */
export function shapePath(
  shape: ShapeId,
  box: Box,
  options: { seed?: number; points?: Point[] } = {},
): string {
  const { x, y, w, h } = box;
  switch (shape) {
    case "rect":
      return `M ${at(box, 0, 0)} L ${at(box, 1, 0)} L ${at(box, 1, 1)} L ${at(box, 0, 1)} Z`;
    case "rounded": {
      const r = Math.min(w, h) * 0.14;
      return [
        `M ${n(x + r)} ${n(y)}`,
        `L ${n(x + w - r)} ${n(y)}`,
        `Q ${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}`,
        `L ${n(x + w)} ${n(y + h - r)}`,
        `Q ${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}`,
        `L ${n(x + r)} ${n(y + h)}`,
        `Q ${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}`,
        `L ${n(x)} ${n(y + r)}`,
        `Q ${n(x)} ${n(y)} ${n(x + r)} ${n(y)} Z`,
      ].join(" ");
    }
    case "circle": {
      const rx = w / 2;
      const ry = h / 2;
      return `M ${n(x)} ${n(y + ry)} A ${n(rx)} ${n(ry)} 0 1 0 ${n(x + w)} ${n(y + ry)} A ${n(rx)} ${n(ry)} 0 1 0 ${n(x)} ${n(y + ry)} Z`;
    }
    case "heart":
      return [
        `M ${at(box, 0.5, 1)}`,
        `C ${at(box, 0.2, 0.8)} ${at(box, 0, 0.56)} ${at(box, 0, 0.3)}`,
        `C ${at(box, 0, 0.12)} ${at(box, 0.13, 0)} ${at(box, 0.29, 0)}`,
        `C ${at(box, 0.4, 0)} ${at(box, 0.47, 0.06)} ${at(box, 0.5, 0.16)}`,
        `C ${at(box, 0.53, 0.06)} ${at(box, 0.6, 0)} ${at(box, 0.71, 0)}`,
        `C ${at(box, 0.87, 0)} ${at(box, 1, 0.12)} ${at(box, 1, 0.3)}`,
        `C ${at(box, 1, 0.56)} ${at(box, 0.8, 0.8)} ${at(box, 0.5, 1)} Z`,
      ].join(" ");
    case "star":
      return polygon(radial(box, 10, (i) => (i % 2 === 0 ? 1 : 0.45)));
    case "burst":
      return polygon(radial(box, 32, (i) => (i % 2 === 0 ? 1 : 0.82)));
    case "arch": {
      const r = w / 2;
      const top = Math.min(r, h);
      return `M ${at(box, 0, 1)} L ${n(x)} ${n(y + top)} A ${n(r)} ${n(top)} 0 0 1 ${n(x + w)} ${n(y + top)} L ${at(box, 1, 1)} Z`;
    }
    case "scallop":
      return scallop(box);
    case "torn":
      return tornEdge(box, options.seed ?? 1);
    case "lasso":
      return polygon(options.points ?? []);
  }
}

export function boundsOf(points: Point[]): Box {
  if (!points.length) {
    return { x: 0, y: 0, w: 0, h: 0 };
  }
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

/* A starting cut that sits in the middle of the photo. */
export function initialBox(shape: ShapeId, width: number, height: number): Box {
  const even = SHAPES.find((s) => s.id === shape)?.even ?? false;
  if (even) {
    const size = Math.min(width, height) * 0.75;
    return { x: (width - size) / 2, y: (height - size) / 2, w: size, h: size };
  }
  return {
    x: width * 0.1,
    y: height * 0.1,
    w: width * 0.8,
    h: height * 0.8,
  };
}

/* Drops points that are too close together, so a freehand cut stays light. */
export function simplify(points: Point[], minGap: number): Point[] {
  const kept: Point[] = [];
  for (const point of points) {
    const last = kept[kept.length - 1];
    if (!last || Math.hypot(point.x - last.x, point.y - last.y) >= minGap) {
      kept.push(point);
    }
  }
  return kept;
}
