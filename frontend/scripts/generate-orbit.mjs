import sharp from "sharp";
import { fileURLToPath } from "node:url";

// Generate the portfolio's decorative knot as a self-contained SVG.
const add = (a, b) => a.map((v, i) => v + b[i]);
const scale = (v, n) => v.map(value => value * n);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = v => scale(v, 1 / Math.hypot(...v));
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);

function rotate([x, y, z]) {
  const a = 0.52, b = -0.16, c = -0.28;
  const y1 = y * Math.cos(a) - z * Math.sin(a);
  const z1 = y * Math.sin(a) + z * Math.cos(a);
  const x2 = x * Math.cos(b) + z1 * Math.sin(b);
  const z2 = -x * Math.sin(b) + z1 * Math.cos(b);
  return [x2 * Math.cos(c) - y1 * Math.sin(c), x2 * Math.sin(c) + y1 * Math.cos(c), z2];
}
function center(t) {
  const r = 2 + 0.66 * Math.cos(3 * t);
  return [r * Math.cos(2 * t), r * Math.sin(2 * t), 0.66 * Math.sin(3 * t)];
}
function surface(t, v) {
  const tangent = unit(add(center(t + 0.001), scale(center(t - 0.001), -1)));
  const normal = unit(cross(tangent, [0, 0, 1]));
  const binormal = unit(cross(tangent, normal));
  const radial = add(scale(normal, Math.cos(v)), scale(binormal, Math.sin(v)));
  return { point: rotate(add(center(t), scale(radial, 0.31))), normal: rotate(radial) };
}
const along = 112, around = 28;
const light = unit([-0.55, -0.75, 1]);
const half = unit(add(light, [0, 0, 1]));
const faces = [];
for (let i = 0; i < along; i++) {
  for (let j = 0; j < around; j++) {
    const t = i / along * Math.PI * 2, t1 = (i + 1) / along * Math.PI * 2;
    const v = j / around * Math.PI * 2, v1 = (j + 1) / around * Math.PI * 2;
    const points = [surface(t, v).point, surface(t1, v).point, surface(t1, v1).point, surface(t, v1).point];
    const n = surface((t + t1) / 2, (v + v1) / 2).normal;
    const brightness = 0.26 + Math.max(0, dot(n, light)) * 0.74;
    const shine = Math.pow(Math.max(0, dot(n, half)), 24) * 0.48;
    const color = [36, 61, 22].map((low, k) => Math.min(255, Math.round(low + ([195, 245, 91][k] - low) * brightness + shine * 55)));
    faces.push({ points, depth: points.reduce((sum, p) => sum + p[2], 0) / 4, color: `rgb(${color.join(",")})` });
  }
}
const project = ([x, y, z]) => {
  const perspective = 1 / (1 - z * 0.035);
  return [x * perspective, -y * perspective];
};
const projected = faces.flatMap(face => face.points.map(project));
const xs = projected.map(p => p[0]), ys = projected.map(p => p[1]);
const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
const fit = Math.min(420 / (maxX - minX), 290 / (maxY - minY));
const polygons = faces.sort((a, b) => a.depth - b.depth).map(face => {
  const points = face.points.map(point => {
    const [x, y] = project(point);
    return `${(260 + (x - (minX + maxX) / 2) * fit).toFixed(2)},${(190 + (y - (minY + maxY) / 2) * fit).toFixed(2)}`;
  }).join(" ");
  return `<polygon points="${points}" fill="${face.color}" stroke="${face.color}" stroke-width=".55" stroke-linejoin="round"/>`;
}).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="760" viewBox="0 0 520 380">${polygons}</svg>`;
await sharp(Buffer.from(svg))
  .webp({ quality: 92, alphaQuality: 100, effort: 6 })
  .toFile(fileURLToPath(new URL("../public/portfolio-orbit.webp", import.meta.url)));
