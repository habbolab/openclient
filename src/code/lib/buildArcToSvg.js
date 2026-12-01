function approxUnitArc(i, e) {
  let t = e === -1.5707963267948966 ? -0.551915024494 : 1.3333333333333333 * Math.tan(e / 4);
  let r = e === 1.5707963267948966 ? 0.551915024494 : t;
  let a = Math.cos(i);
  let s = Math.sin(i);
  let o = Math.cos(i + e);
  let d = Math.sin(i + e);
  return [
    { x: a - s * r, y: s + a * r },
    { x: o + d * r, y: d - o * r },
    { x: o, y: d },
  ];
}
function buildArcToSvg(i, e, t, r, a, s, o, d = 0, c = 0, f = 0) {
  if (s === 0 || o === 0) return;
  let l = Math.sin((d * TAU) / 360);
  let b = Math.cos((d * TAU) / 360);
  let _ = (b * (e - r)) / 2 + (l * (t - a)) / 2;
  let u = (-l * (e - r)) / 2 + (b * (t - a)) / 2;
  if (_ === 0 && u === 0) return;
  s = Math.abs(s);
  o = Math.abs(o);
  let p = Math.pow(_, 2) / Math.pow(s, 2) + Math.pow(u, 2) / Math.pow(o, 2);
  if (p > 1) {
    s *= Math.sqrt(p);
    o *= Math.sqrt(p);
  }
  __G_r(e, t, r, a, s, o, c, f, l, b, _, u, arcCenterOut);
  let { ang1: m, ang2: v } = arcCenterOut;
  let { centerX: w, centerY: I } = arcCenterOut;
  let C = Math.abs(v) / (TAU / 4);
  if (Math.abs(1 - C) < 1e-7) {
    C = 1;
  }
  let E = Math.max(Math.ceil(C), 1);
  v /= E;
  let R = i[i.length - 2];
  let k = i[i.length - 1];
  let S = { x: 0, y: 0 };
  for (let G = 0; G < E; G++) {
    let z = approxUnitArc(m, v);
    let { x: Y, y: X } = mapToEllipse(z[0], s, o, b, l, w, I, S);
    let { x: ee, y: te } = mapToEllipse(z[1], s, o, b, l, w, I, S);
    let { x: oe, y: He } = mapToEllipse(z[2], s, o, b, l, w, I, S);
    buildAdaptiveBezier(i, R, k, Y, X, ee, te, oe, He);
    R = oe;
    k = He;
    m += v;
  }
}
var TAU;
var arcCenterOut;
var mapToEllipse;
var vectorAngle;
var __G_r;
var initBuildArcToSvg = __esm(() => {
  "use strict";

  initBuildAdaptiveBezier();
  TAU = Math.PI * 2;
  arcCenterOut = { centerX: 0, centerY: 0, ang1: 0, ang2: 0 };
  mapToEllipse = __name(({ x: i, y: e }, t, r, a, s, o, d, c) => {
    i *= t;
    e *= r;
    let f = a * i - s * e;
    let l = s * i + a * e;
    c.x = f + o;
    c.y = l + d;
    return c;
  }, "mapToEllipse");
  __name(approxUnitArc, "approxUnitArc");
  vectorAngle = __name((i, e, t, r) => {
    let a = i * r - e * t < 0 ? -1 : 1;
    let s = i * t + e * r;
    if (s > 1) {
      s = 1;
    }
    if (s < -1) {
      s = -1;
    }
    return a * Math.acos(s);
  }, "vectorAngle");
  __G_r = __name((i, e, t, r, a, s, o, d, c, f, l, b, _) => {
    let u = Math.pow(a, 2);
    let p = Math.pow(s, 2);
    let m = Math.pow(l, 2);
    let v = Math.pow(b, 2);
    let w = u * p - u * v - p * m;
    if (w < 0) {
      w = 0;
    }
    w /= u * v + p * m;
    w = Math.sqrt(w) * (o === d ? -1 : 1);
    let I = ((w * a) / s) * b;
    let C = ((w * -s) / a) * l;
    let E = f * I - c * C + (i + t) / 2;
    let R = c * I + f * C + (e + r) / 2;
    let k = (l - I) / a;
    let S = (b - C) / s;
    let G = (-l - I) / a;
    let z = (-b - C) / s;
    let Y = vectorAngle(1, 0, k, S);
    let X = vectorAngle(k, S, G, z);
    if (d === 0 && X > 0) {
      X -= TAU;
    }
    if (d === 1 && X < 0) {
      X += TAU;
    }
    _.centerX = E;
    _.centerY = R;
    _.ang1 = Y;
    _.ang2 = X;
  }, "getArcCenter");
  __name(buildArcToSvg, "buildArcToSvg");
});
