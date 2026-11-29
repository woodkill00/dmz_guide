import { sha256Text } from "./evidence-sha256.mjs";
export const domainVersion = "dmzhub-domain-affine-v1";
export const reviewedProofDigest =
  "3452d9f342753f13f861df3103da7dcbdce89c6d9009b5c5d961316d74cac883";
const canonical =
  "377393bf8bb36140ee97702e2ce3950acc7f62841f9bf66f9a9adc8a9f740acb";
let cachedText, cached;
const freeze = (v) => {
  if (v && typeof v === "object" && !Object.isFrozen(v)) {
    for (const x of Object.values(v)) freeze(x);
    Object.freeze(v);
  }
  return v;
};
const cross = (a, b, c) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function hullOf(points) {
  const p = [
      ...new Map(points.map((p) => [JSON.stringify(p), p])).values(),
    ].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    lo = [],
    hi = [];
  for (const point of p) {
    while (lo.length > 1 && cross(lo.at(-2), lo.at(-1), point) <= 0) lo.pop();
    lo.push(point);
  }
  for (const point of p.reverse()) {
    while (hi.length > 1 && cross(hi.at(-2), hi.at(-1), point) <= 0) hi.pop();
    hi.push(point);
  }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
function signedDistance(p, hull) {
  return Math.min(
    ...hull.map((a, i) => {
      const b = hull[(i + 1) % hull.length];
      return cross(a, b, p) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    }),
  );
}
const roundEven = (x) => {
  const f = Math.floor(x);
  return x - f === 0.5 ? (f % 2 ? f + 1 : f) : Math.round(x);
};
function solve(matrix, values) {
  const a = matrix.map((r, i) => [...r, values[i]]);
  for (let c = 0; c < 3; c++) {
    let pivot = c;
    for (let i = c + 1; i < 3; i++)
      if (Math.abs(a[i][c]) > Math.abs(a[pivot][c])) pivot = i;
    if (Math.abs(a[pivot][c]) < 1e-10) throw Error("Degenerate support fit.");
    [a[c], a[pivot]] = [a[pivot], a[c]];
    const scale = a[c][c];
    for (let k = c; k < 4; k++) a[c][k] /= scale;
    for (let i = 0; i < 3; i++)
      if (i !== c) {
        const scale = a[i][c];
        for (let k = c; k < 4; k++) a[i][k] -= scale * a[c][k];
      }
  }
  return a.map((r) => r[3]);
}
export function project(point, m) {
  return [
    m[0][0] * point[0] + m[0][1] * point[1] + m[0][2],
    m[1][0] * point[0] + m[1][1] * point[1] + m[1][2],
  ];
}
export function frameDescriptor(metadata) {
  const m = metadata.data,
    s = m.surfaces[0];
  return {
    map: m.map.slug,
    revision: m.revision.slug,
    surface: s.slug,
    grid: s.grid,
    tileSetKey: s.tile_set.key,
    manifest: s.tile_set.manifest,
  };
}
const stable = (v) =>
  Array.isArray(v)
    ? v.map(stable)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.entries(v)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, v]) => [k, stable(v)]),
        )
      : v;
export const sameDescriptor = (a, b) =>
  JSON.stringify(stable(a)) === JSON.stringify(stable(b));
export function reviewedDomain(text) {
  if (text === cachedText && cached) return cached;
  if (typeof text !== "string" || sha256Text(text) !== reviewedProofDigest)
    throw Error("Unreviewed registration evidence digest.");
  const p = JSON.parse(text);
  if (
    p.version !== domainVersion ||
    p.canonicalRasterDigest !== canonical ||
    p.support.length !== 4978 ||
    p.patches.length !== 110 ||
    p.tiles.length !== 64
  )
    throw Error("Invalid reviewed evidence.");
  const valid = p.patches.filter((r) => r[4] >= 0.9 && r[5] <= 0.8),
    matrix = Array.from({ length: 3 }, () => [0, 0, 0]),
    tx = [0, 0, 0],
    ty = [0, 0, 0];
  let fitCount = 0;
  for (const r of p.support) {
    const source = r.slice(0, 2).map(roundEven),
      target = r.slice(2, 4).map(roundEven);
    const fit =
      p.patches.every(
        (q) =>
          Math.max(Math.abs(source[0] - q[0]), Math.abs(source[1] - q[1])) >=
          96,
      ) &&
      valid.every(
        (q) =>
          Math.max(Math.abs(target[0] - q[2]), Math.abs(target[1] - q[3])) >=
          96,
      );
    if (Number(fit) !== r[5] || r[4] < 0.9)
      throw Error("Dependent patch windows.");
    if (!fit) continue;
    fitCount++;
    const z = [r[0] / 4096, r[1] / 4096, 1];
    for (let i = 0; i < 3; i++) {
      tx[i] += z[i] * r[2];
      ty[i] += z[i] * r[3];
      for (let j = 0; j < 3; j++) matrix[i][j] += z[i] * z[j];
    }
  }
  const x = solve(matrix, tx),
    y = solve(matrix, ty),
    m = [
      [x[0] / 4096, x[1] / 4096, x[2]],
      [y[0] / 4096, y[1] / 4096, y[2]],
    ];
  if (
    m[0][0] <= 0 ||
    m[1][1] <= 0 ||
    m[0][0] * m[1][1] - m[0][1] * m[1][0] <= 1e-8
  )
    throw Error("Unsupported transform orientation.");
  const error = (r) => {
    const q = project(r, m);
    if (q.some((n) => !Number.isFinite(n) || n < 0 || n > 4096))
      throw Error("Canonical transform bounds.");
    return Math.hypot(q[0] - r[2], q[1] - r[3]);
  };
  const errors = valid.map(error),
    rms = Math.sqrt(errors.reduce((s, n) => s + n * n, 0) / errors.length),
    maxError = Math.max(...errors),
    supportMax = Math.max(...p.support.map(error)),
    hull = hullOf(p.support.map((r) => r.slice(0, 2)));
  if (
    fitCount !== 2270 ||
    valid.length !== 71 ||
    rms > 8 ||
    maxError > 16 ||
    supportMax > 16 ||
    hull.length !== p.hull.length ||
    p.hull.some(
      (a) => !hull.some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-7),
    )
  )
    throw Error("Reviewed alignment residuals or hull fail.");
  const xs = hull.map((p) => p[0]),
    ys = hull.map((p) => p[1]),
    left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys),
    band = 0.1 * Math.min(right - left, bottom - top),
    inside = valid.filter((p) => signedDistance(p, hull) >= 0),
    boundary = inside.filter((p) => signedDistance(p, hull) <= band),
    quadrants = new Set(
      inside.map(
        (p) => `${p[0] >= (left + right) / 2},${p[1] >= (top + bottom) / 2}`,
      ),
    );
  if (
    inside.length < 70 ||
    boundary.length < 24 ||
    quadrants.size !== 4 ||
    ![
      inside.some((p) => p[0] <= left + 0.1 * (right - left)),
      inside.some((p) => p[0] >= right - 0.1 * (right - left)),
      inside.some((p) => p[1] <= top + 0.1 * (bottom - top)),
      inside.some((p) => p[1] >= bottom - 0.1 * (bottom - top)),
    ].every(Boolean)
  )
    throw Error("Insufficient independent domain coverage.");
  cachedText = text;
  cached = freeze({
    proof: p,
    hull,
    matrix: m,
    fitCount,
    holdoutCount: valid.length,
    insideHoldouts: inside.length,
    rms,
    maxError,
    supportMax,
  });
  return cached;
}
function unitPair(p) {
  if (
    !Array.isArray(p) ||
    p.length !== 2 ||
    p.some(
      (n) => typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 1,
    )
  )
    throw Error("Invalid source geometry coordinate.");
  return p.map((n) => n * 4096);
}
export function containsGeometry(row, hull) {
  const points = [unitPair([row.x, row.y])],
    circles = [];
  let count = 0;
  function geometry(g) {
    if (!g || typeof g !== "object") throw Error("Missing source geometry.");
    if (g.type === "Point") points.push(unitPair(g.coordinates));
    else if (g.type === "Circle") {
      const center = unitPair(g.center);
      if (
        typeof g.radius !== "number" ||
        !Number.isFinite(g.radius) ||
        g.radius <= 0 ||
        g.radius > 1
      )
        throw Error("Invalid source circle.");
      circles.push([center, g.radius * 4096]);
    } else if (g.type === "LineString" || g.type === "Polygon") {
      const paths = g.type === "Polygon" ? g.coordinates : [g.coordinates];
      if (!Array.isArray(paths) || !paths.length || paths.length > 20)
        throw Error("Invalid source path.");
      for (const path of paths) {
        if (
          !Array.isArray(path) ||
          path.length < (g.type === "Polygon" ? 4 : 2) ||
          (count += path.length) > 1000
        )
          throw Error("Source path capacity.");
        for (const p of path) points.push(unitPair(p));
        if (
          g.type === "Polygon" &&
          JSON.stringify(path[0]) !== JSON.stringify(path.at(-1))
        )
          throw Error("Unclosed source polygon.");
      }
    } else throw Error("Unsupported source geometry.");
  }
  geometry(row.geometry);
  if (row.area !== undefined && row.area !== null) {
    if (typeof row.area !== "object" || !row.area.geometry)
      throw Error("Invalid nested source area.");
    geometry(row.area.geometry);
  }
  return (
    points.every((p) => signedDistance(p, hull) >= 0) &&
    circles.every(([center, radius]) => signedDistance(center, hull) >= radius)
  );
}
export function validateDMZHubCapture(capture) {
  if (
    capture?.schemaVersion !== 1 ||
    capture?.sourcePage !== "https://dmzhub.gg/maps/hajin" ||
    capture.registrationEvidence?.version !== domainVersion
  )
    throw Error("DMZHub registration proof required.");
  const d = reviewedDomain(capture.registrationEvidence.proof);
  if (
    !sameDescriptor(capture.sourceFrame, d.proof.descriptor) ||
    !Array.isArray(capture.records) ||
    capture.records.length < 1 ||
    capture.records.length > 5000 ||
    !Array.isArray(capture.categories) ||
    capture.categories.length < 1 ||
    capture.categories.length > 100
  )
    throw Error("DMZHub source frame changed.");
  let mapped = 0,
    unplaced = 0;
  const ids = new Set();
  for (const r of capture.records) {
    if (ids.has(r.id)) throw Error("Duplicate source identity.");
    ids.add(r.id);
    if (
      !/^f_[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(
        r.id,
      ) ||
      typeof r.sourceX !== "number" ||
      typeof r.sourceY !== "number"
    )
      throw Error("Invalid DMZHub source identity.");
    const source = {
        x: r.sourceX / 4096,
        y: r.sourceY / 4096,
        geometry: r.sourceGeometry,
        area: r.sourceArea,
      },
      ok = containsGeometry(source, d.hull),
      point = project([r.sourceX, r.sourceY], d.matrix),
      placed =
        ok && point.every((n) => Number.isFinite(n) && n >= 0 && n <= 4096);
    if (placed) {
      if (
        r.placement !== undefined ||
        !Number.isFinite(r.x) ||
        !Number.isFinite(r.y) ||
        Math.abs(r.x - point[0] / 4096) > 1e-10 ||
        Math.abs(r.y - point[1] / 4096) > 1e-10 ||
        typeof r.x !== "number" ||
        typeof r.y !== "number"
      )
        throw Error("Derived coordinate does not match proof.");
      mapped++;
    } else {
      if (r.placement !== "reference" || r.x !== null || r.y !== null)
        throw Error("Unsupported geometry must remain unplaced.");
      unplaced++;
    }
  }
  return { mapped, unplaced, domain: d };
}
