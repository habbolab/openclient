function roundedShapeArc(i, e, t) {
  let r = __name((o, d) => {
    let c = d.x - o.x;
    let f = d.y - o.y;
    let l = Math.sqrt(c * c + f * f);
    let b = c / l;
    let _ = f / l;
    return { len: l, nx: b, ny: _ };
  }, "vecFrom");
  let a = __name((o, d) => {
    if (o === 0) {
      i.moveTo(d.x, d.y);
    } else {
      i.lineTo(d.x, d.y);
    }
  }, "sharpCorner");
  let s = e[e.length - 1];
  for (let o = 0; o < e.length; o++) {
    let d = e[o % e.length];
    let radius = d.radius ?? t;
    if (radius <= 0) {
      a(o, d);
      s = d;
      continue;
    }
    let f = e[(o + 1) % e.length];
    let l = r(d, s);
    let b = r(d, f);
    if (l.len < 1e-4 || b.len < 1e-4) {
      a(o, d);
      s = d;
      continue;
    }
    let _ = Math.asin(l.nx * b.ny - l.ny * b.nx);
    let u = 1;
    let p = false;
    if (l.nx * b.nx - l.ny * -b.ny < 0) {
      if (_ < 0) {
        _ = Math.PI + _;
      } else {
        _ = Math.PI - _;
        u = -1;
        p = true;
      }
    } else {
      if (_ > 0) {
        u = -1;
        p = true;
      }
    }
    let m = _ / 2;
    let v;
    let w = Math.abs((Math.cos(m) * radius) / Math.sin(m));
    if (w > Math.min(l.len / 2, b.len / 2)) {
      w = Math.min(l.len / 2, b.len / 2);
      v = Math.abs((w * Math.sin(m)) / Math.cos(m));
    } else {
      v = radius;
    }
    let I = d.x + b.nx * w + -b.ny * v * u;
    let C = d.y + b.ny * w + b.nx * v * u;
    let W = Math.atan2(l.ny, l.nx) + (Math.PI / 2) * u;
    let T = Math.atan2(b.ny, b.nx) - (Math.PI / 2) * u;
    if (o === 0) {
      i.moveTo(I + Math.cos(W) * v, C + Math.sin(W) * v);
    }
    i.arc(I, C, v, W, T, p);
    s = d;
  }
}
function roundedShapeQuadraticCurve(i, e, t, r) {
  let a = __name((d, c) => Math.sqrt((d.x - c.x) ** 2 + (d.y - c.y) ** 2), "distance");
  let s = __name((d, c, f) => ({ x: d.x + (c.x - d.x) * f, y: d.y + (c.y - d.y) * f }), "pointLerp");
  let length = e.length;
  for (let d = 0; d < length; d++) {
    let c = e[(d + 1) % length];
    let radius = c.radius ?? t;
    if (radius <= 0) {
      if (d === 0) {
        i.moveTo(c.x, c.y);
      } else {
        i.lineTo(c.x, c.y);
      }
      continue;
    }
    let l = e[d];
    let b = e[(d + 2) % length];
    let _ = a(l, c);
    let u;
    if (_ < 1e-4) u = c;
    else {
      let v = Math.min(_ / 2, radius);
      u = s(c, l, v / _);
    }
    let p = a(b, c);
    let m;
    if (p < 1e-4) m = c;
    else {
      let v = Math.min(p / 2, radius);
      m = s(c, b, v / p);
    }
    if (d === 0) {
      i.moveTo(u.x, u.y);
    } else {
      i.lineTo(u.x, u.y);
    }
    i.quadraticCurveTo(c.x, c.y, m.x, m.y, r);
  }
}
var initRoundedShapeArc = __esm(() => {
  "use strict";

  __name(roundedShapeArc, "roundedShapeArc");
  __name(roundedShapeQuadraticCurve, "roundedShapeQuadraticCurve");
});
