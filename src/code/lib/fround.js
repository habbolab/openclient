var fround = Math.fround;
var farDistance = -1e3;
var scanYBias = 0.0010000000474974513;
var scanYEpsilon = fround(1e-8);
function rasterizeAir32AdfDistances(i, e) {
  return rasterizeAir32AdfDistancesAtScale(i, e, 3);
}
__name(rasterizeAir32AdfDistances, "rasterizeAir32AdfDistances");
function rasterizeAir32GrayscaleAdfDistances(i, e) {
  return rasterizeAir32AdfDistancesAtScale(i, e, 1);
}
__name(rasterizeAir32GrayscaleAdfDistances, "rasterizeAir32GrayscaleAdfDistances");
function rasterizeAir32AdfDistancesAtScale(i, e, t) {
  validate(i, e);
  let r = e.width * t;
  let height = e.height;
  let s = fround(1 / t);
  let o = 1;
  let d = t;
  let c = 1;
  let f = fround(Math.max(Math.abs(fround(e.outsideCutoff)), Math.abs(fround(e.insideCutoff))));
  let float32Array = new Float32Array(r * height);
  float32Array.fill(farDistance);
  let b = { width: r, height, stepX: s, stepY: o, inverseX: d, inverseY: c, values: float32Array };
  if (f !== 0) {
    for (let _ of i) rasterizeLineRectangle(_, f, b);
    for (let _ of i) rasterizeEndpoint(_.to, f, b);
  }
  applyWindingSigns(i, b);
  return { width: r, height, values: float32Array };
}
__name(rasterizeAir32AdfDistancesAtScale, "rasterizeAir32AdfDistancesAtScale");
function rasterizeLineRectangle(i, e, t) {
  let { from: r, to: a } = i;
  let s = fround(a.x - r.x);
  let o = fround(a.y - r.y);
  let d = fround(Math.sqrt(s * s + o * o));
  if (!(d > 0)) return;
  let c = fround(1 / d);
  let f = fround(o * c);
  let l = fround(-s * c);
  if (f === 0 || l === 0) {
    rasterizeAxisLine(i, e, f, l, t);
    return;
  }
  let b = fround(e * f);
  let _ = fround(e * l);
  let u = __name((S, V, distance) => ({ x: fround(S * t.inverseX), y: fround(V * t.inverseY), distance }), "vertex");
  let p = u(r.x - b, r.y - _, -e);
  let m = u(r.x + b, r.y + _, e);
  let v = u(a.x - b, a.y - _, -e);
  let w = u(a.x + b, a.y + _, e);
  let I = fround(((a.x - r.x) * t.inverseX) / ((a.y - r.y) * t.inverseY));
  let C = fround((f * t.inverseX) / (l * t.inverseY));
  let W = fround(t.stepY / l);
  let T = [makeEdge(p, v, I, 0), makeEdge(m, w, I, 0), makeEdge(p, m, C, W), makeEdge(v, w, C, W)];
  let k = fround(f * t.stepX);
  rasterizePolygonRows(T, k, t);
}
__name(rasterizeLineRectangle, "rasterizeLineRectangle");
function makeEdge(i, e, t, r) {
  let a = i.y <= e.y ? i : e;
  let s = a === i ? e : i;
  let o = Math.max(0, Math.ceil(a.y));
  let d = Math.floor(s.y);
  let c = fround(o - a.y);
  let f = fround(c * t + a.x);
  let l = fround(c * r + a.distance);
  let map = new Map();
  for (let i = o; i <= d; i++) {
    map.set(i, { x: f, distance: l });
    f = fround(f + t);
    l = fround(l + r);
  }
  return map;
}
__name(makeEdge, "makeEdge");
function rasterizePolygonRows(i, e, t) {
  for (let r = 0; r < t.height; r++) {
    let a = [];
    for (let b of i) {
      let _ = b.get(r);
      if (_) {
        a.push(_);
      }
    }
    if (a.length < 2) continue;
    a.sort((b, _) => b.x - _.x);
    let s = a[0];
    let o = a.at(-1);
    let d = Math.max(0, Math.ceil(s.x));
    let c = Math.min(t.width - 1, Math.ceil(o.x) - 1);
    if (d > c) continue;
    let f = fround((d - s.x) * e + s.distance);
    let l = r * t.width + d;
    for (let b = d; b <= c; b++, l++) {
      let _ = -Math.abs(f);
      if (Math.abs(_) <= Math.abs(t.values[l])) {
        t.values[l] = _;
      }
      f = fround(f + e);
    }
  }
}
__name(rasterizePolygonRows, "rasterizePolygonRows");
function rasterizeEndpoint(i, e, t) {
  let r = Math.max(0, Math.ceil((i.x - e) * t.inverseX));
  let a = Math.min(t.width - 1, Math.ceil((i.x + e) * t.inverseX) - 1);
  let s = Math.max(0, Math.ceil((i.y - e) * t.inverseY));
  let o = Math.min(t.height - 1, Math.ceil((i.y + e) * t.inverseY) - 1);
  if (r > a || s > o) return;
  let float32Array = new Float32Array(a - r + 1);
  let c = fround(r * t.stepX - i.x);
  for (let i = 0; i < float32Array.length; i++) {
    float32Array[i] = c;
    c = fround(c + t.stepX);
  }
  let f = fround(s * t.stepY - i.y);
  for (let i = s; i <= o; i++) {
    let b = i * t.width + r;
    for (let _ = r; _ <= a; _++, b++) {
      let u = float32Array[_ - r];
      let p = fround(u * u + f * f);
      if (t.values[b] * t.values[b] >= p) {
        t.values[b] = -fround(Math.sqrt(p));
      }
    }
    f = fround(f + t.stepY);
  }
}
__name(rasterizeEndpoint, "rasterizeEndpoint");
function rasterizeAxisLine(i, e, t, r, a) {
  let s = t !== 0;
  let o = fround((s ? i.from.x - e : Math.min(i.from.x, i.to.x)) * a.inverseX);
  let d = fround((s ? i.from.x + e : Math.max(i.from.x, i.to.x)) * a.inverseX);
  let c = fround((s ? Math.min(i.from.y, i.to.y) : i.from.y - e) * a.inverseY);
  let f = fround((s ? Math.max(i.from.y, i.to.y) : i.from.y + e) * a.inverseY);
  let l = Math.max(0, Math.ceil(o));
  let b = Math.min(a.width - 1, Math.ceil(d) - 1);
  let _ = Math.max(0, Math.ceil(c));
  let u = Math.min(a.height - 1, Math.ceil(f) - 1);
  if (!(l > b || _ > u))
    if (s) {
      let p = fround(i.from.x - l * a.stepX);
      for (let i = _; i <= u; i++) {
        let v = p;
        let w = i * a.width + l;
        for (let I = l; I <= b; I++, w++) {
          let C = -Math.abs(v);
          if (Math.abs(C) <= Math.abs(a.values[w])) {
            a.values[w] = C;
          }
          v = fround(v - a.stepX);
        }
      }
    } else {
      let p = fround(i.from.y - _ * a.stepY);
      for (let i = _; i <= u; i++) {
        let v = -Math.abs(p);
        let w = i * a.width + l;
        for (let I = l; I <= b; I++, w++)
          if (Math.abs(v) <= Math.abs(a.values[w])) {
            a.values[w] = v;
          }
        p = fround(p - a.stepY);
      }
    }
}
__name(rasterizeAxisLine, "rasterizeAxisLine");
function applyWindingSigns(i, e) {
  let int8Array = new Int8Array(e.width * e.height);
  for (let r of i) rasterizeWindingLine(r, int8Array, e);
  for (let i = 0; i < e.height; i++) {
    let a = 0;
    let s = i * e.width;
    for (let o = 0; o < e.width; o++, s++) {
      a = (a + int8Array[s]) & 255;
      if (a !== 0) {
        e.values[s] = -e.values[s];
      }
    }
  }
}
__name(applyWindingSigns, "applyWindingSigns");
function rasterizeWindingLine(i, e, t) {
  let r = fround(i.from.x * t.inverseX);
  let a = fround(i.to.x * t.inverseX);
  let s = biasScanY(fround(i.from.y * t.inverseY));
  let o = biasScanY(fround(i.to.y * t.inverseY));
  let d = Math.trunc(s);
  let c = Math.trunc(o);
  if (d === c || (s < 0 && o < 0)) return;
  let f = o > s;
  let b = (f ? s : o) >= 0 ? (f ? d : c) + 1 : 0;
  let _ = f ? c : d;
  _ = Math.min(t.height - 1, _);
  if (b > _) return;
  let u = fround(a - r);
  let p = fround(1 / (o - s));
  let m = fround((b - s) * p);
  let v = fround(u * p);
  let w = fround(u * m + r + 1);
  let I = f ? 1 : -1;
  let C = b * t.width;
  for (let W = b; W <= _; W++, C += t.width) {
    let T = Math.trunc(w);
    if (T >= 0 && T < t.width) {
      e[C + T] += I;
    }
    w = fround(w + v);
  }
}
__name(rasterizeWindingLine, "rasterizeWindingLine");
function biasScanY(i) {
  let e = Math.trunc(i);
  let t = e - i;
  if (t < 0) {
    t = -e - i;
  }
  return fround(t) <= scanYEpsilon ? fround(i - scanYBias) : i;
}
__name(biasScanY, "biasScanY");
function validate(i, e) {
  if (
    !Array.isArray(i) ||
    i.some(
      (t) =>
        !t?.from ||
        !t?.to ||
        !Number.isFinite(t.from.x) ||
        !Number.isFinite(t.from.y) ||
        !Number.isFinite(t.to.x) ||
        !Number.isFinite(t.to.y),
    )
  )
    throw new TypeError("lines must contain finite from/to points");
  if (
    !e ||
    !Number.isInteger(e.width) ||
    e.width < 1 ||
    !Number.isInteger(e.height) ||
    e.height < 1 ||
    !Number.isFinite(e.outsideCutoff) ||
    !Number.isFinite(e.insideCutoff)
  )
    throw new TypeError("setup must contain dimensions and finite cutoffs");
}
__name(validate, "validate");
function reduceAir32LcdColor(i, e, t, r = 0.5) {
  for (let [d, c] of Object.entries({ red: i, green: e, blue: t }))
    if (!Number.isInteger(c) || c < 0 || c > 255) throw new RangeError(`${d} must be an 8-bit integer`);
  if (!Number.isFinite(r)) throw new TypeError("amount must be finite");
  let a = Math.trunc((1 - r) * 64);
  let s = Math.floor(i * 0.299) + Math.floor(e * 0.587) + Math.floor(t * 0.114);
  let o = Math.abs(i - s) + Math.abs(e - s) + Math.abs(t - s);
  return o <= a ? [i, e, t] : [i, e, t].map((d) => s + Math.trunc(((d - s) * a) / o));
}
__name(reduceAir32LcdColor, "reduceAir32LcdColor");
function air32ColorType(i, e = 255) {
  let [t, r, a] = normalizeRgb(i);
  if (!Number.isInteger(e) || e < 0 || e > 255) throw new RangeError("globalAlpha must be an 8-bit integer");
  let s = e + 1;
  let o = Math.floor((t * s) / 256);
  let d = Math.floor((r * s) / 256);
  let c = Math.floor((a * s) / 256);
  return 30 * o + 59 * d + 11 * c > 2e4 ? "light" : "dark";
}
__name(air32ColorType, "air32ColorType");
function normalizeRgb(i) {
  if (Number.isSafeInteger(i) && i >= 0 && i <= 16777215) return [i >>> 16, (i >>> 8) & 255, i & 255];
  if (
    (Array.isArray(i) || ArrayBuffer.isView(i)) &&
    i.length >= 3 &&
    [...i.slice(0, 3)].every((e) => Number.isInteger(e) && e >= 0 && e <= 255)
  )
    return [i[0], i[1], i[2]];
  throw new RangeError("color must be a 24-bit integer or RGB byte array");
}
__name(normalizeRgb, "normalizeRgb");
