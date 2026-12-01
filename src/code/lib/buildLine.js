function square(i, e, t, r, a, s, o, d) {
  let c = i - t * a;
  let f = e - r * a;
  let l = i + t * s;
  let b = e + r * s;
  let _;
  let u;
  if (o) {
    _ = r;
    u = -t;
  } else {
    _ = -r;
    u = t;
  }
  let p = c + _;
  let m = f + u;
  let v = l + _;
  let w = b + u;
  d.push(p, m);
  d.push(v, w);
  return 2;
}
function round(i, e, t, r, a, s, o, d) {
  let c = t - i;
  let f = r - e;
  let l = Math.atan2(c, f);
  let b = Math.atan2(a - i, s - e);
  if (d && l < b) {
    l += Math.PI * 2;
  } else {
    if (!d && l > b) {
      b += Math.PI * 2;
    }
  }
  let _ = l;
  let u = b - l;
  let p = Math.abs(u);
  let m = Math.sqrt(c * c + f * f);
  let v = (((15 * p * Math.sqrt(m)) / Math.PI) >> 0) + 1;
  let w = u / v;
  _ += w;
  if (d) {
    o.push(i, e);
    o.push(t, r);
    for (let I = 1, C = _; I < v; I++, C += w) {
      o.push(i, e);
      o.push(i + Math.sin(C) * m, e + Math.cos(C) * m);
    }
    o.push(i, e);
    o.push(a, s);
  } else {
    o.push(t, r);
    o.push(i, e);
    for (let I = 1, C = _; I < v; I++, C += w) {
      o.push(i + Math.sin(C) * m, e + Math.cos(C) * m);
      o.push(i, e);
    }
    o.push(a, s);
    o.push(i, e);
  }
  return v * 2;
}
function buildLine(i, e, t, r, a, s) {
  let o = 1e-4;
  if (i.length === 0) return;
  let d = e;
  let c = d.alignment;
  if (e.alignment !== 0.5) {
    let q = getOrientationOfPoints(i);
    if (t) {
      q *= -1;
    }
    c = (c - 0.5) * q + 0.5;
  }
  let f = new Point(i[0], i[1]);
  let l = new Point(i[i.length - 2], i[i.length - 1]);
  let b = r;
  let _ = Math.abs(f.x - l.x) < o && Math.abs(f.y - l.y) < o;
  if (b) {
    i = i.slice();
    if (_) {
      i.pop();
      i.pop();
      l.set(i[i.length - 2], i[i.length - 1]);
    }
    let q = (f.x + l.x) * 0.5;
    let _e = (l.y + f.y) * 0.5;
    i.unshift(q, _e);
    i.push(q, _e);
  }
  let u = a;
  let p = i.length / 2;
  let m = i.length;
  let v = u.length / 2;
  let w = d.width / 2;
  let I = w * w;
  let C = d.miterLimit * d.miterLimit;
  let E = i[0];
  let R = i[1];
  let k = i[2];
  let S = i[3];
  let G = 0;
  let z = 0;
  let Y = -(R - S);
  let X = E - k;
  let ee = 0;
  let te = 0;
  let oe = Math.sqrt(Y * Y + X * X);
  Y /= oe;
  X /= oe;
  Y *= w;
  X *= w;
  let He = c;
  let le = (1 - He) * 2;
  let Qe = He * 2;
  if (!b) {
    if (d.cap === "round") {
      m +=
        round(
          E - Y * (le - Qe) * 0.5,
          R - X * (le - Qe) * 0.5,
          E - Y * le,
          R - X * le,
          E + Y * Qe,
          R + X * Qe,
          u,
          true,
        ) + 2;
    } else {
      if (d.cap === "square") {
        m += square(E, R, Y, X, le, Qe, true, u);
      }
    }
  }
  u.push(E - Y * le, R - X * le);
  u.push(E + Y * Qe, R + X * Qe);
  for (let q = 1; q < p - 1; ++q) {
    E = i[(q - 1) * 2];
    R = i[(q - 1) * 2 + 1];
    k = i[q * 2];
    S = i[q * 2 + 1];
    G = i[(q + 1) * 2];
    z = i[(q + 1) * 2 + 1];
    Y = -(R - S);
    X = E - k;
    oe = Math.sqrt(Y * Y + X * X);
    Y /= oe;
    X /= oe;
    Y *= w;
    X *= w;
    ee = -(S - z);
    te = k - G;
    oe = Math.sqrt(ee * ee + te * te);
    ee /= oe;
    te /= oe;
    ee *= w;
    te *= w;
    let _e = k - E;
    let Se = R - S;
    let Pe = k - G;
    let Ee = z - S;
    let pr = _e * Pe + Se * Ee;
    let lr = Se * Pe - Ee * _e;
    let Ji = lr < 0;
    if (Math.abs(lr) < 0.001 * Math.abs(pr)) {
      u.push(k - Y * le, S - X * le);
      u.push(k + Y * Qe, S + X * Qe);
      if (pr >= 0) {
        if (d.join === "round") {
          m += round(k, S, k - Y * le, S - X * le, k - ee * le, S - te * le, u, false) + 4;
        } else {
          m += 2;
        }
        u.push(k - ee * Qe, S - te * Qe);
        u.push(k + ee * le, S + te * le);
      }
      continue;
    }
    let vs = (-Y + E) * (-X + S) - (-Y + k) * (-X + R);
    let vo = (-ee + G) * (-te + S) - (-ee + k) * (-te + z);
    let $l = (_e * vo - Pe * vs) / lr;
    let E3 = (Ee * vs - Se * vo) / lr;
    let Sw = ($l - k) * ($l - k) + (E3 - S) * (E3 - S);
    let Hh = k + ($l - k) * le;
    let t_ = S + (E3 - S) * le;
    let r_ = k - ($l - k) * Qe;
    let Uh = S - (E3 - S) * Qe;
    let i7 = Math.min(_e * _e + Se * Se, Pe * Pe + Ee * Ee);
    let M3 = Ji ? le : Qe;
    let tq = i7 + M3 * M3 * I;
    if (Sw <= tq) {
      if (d.join === "bevel" || Sw / I > C) {
        if (Ji) {
          u.push(Hh, t_);
          u.push(k + Y * Qe, S + X * Qe);
          u.push(Hh, t_);
          u.push(k + ee * Qe, S + te * Qe);
        } else {
          u.push(k - Y * le, S - X * le);
          u.push(r_, Uh);
          u.push(k - ee * le, S - te * le);
          u.push(r_, Uh);
        }
        m += 2;
      } else {
        if (d.join === "round") {
          if (Ji) {
            u.push(Hh, t_);
            u.push(k + Y * Qe, S + X * Qe);
            m += round(k, S, k + Y * Qe, S + X * Qe, k + ee * Qe, S + te * Qe, u, true) + 4;
            u.push(Hh, t_);
            u.push(k + ee * Qe, S + te * Qe);
          } else {
            u.push(k - Y * le, S - X * le);
            u.push(r_, Uh);
            m += round(k, S, k - Y * le, S - X * le, k - ee * le, S - te * le, u, false) + 4;
            u.push(k - ee * le, S - te * le);
            u.push(r_, Uh);
          }
        } else {
          u.push(Hh, t_);
          u.push(r_, Uh);
        }
      }
    } else {
      u.push(k - Y * le, S - X * le);
      u.push(k + Y * Qe, S + X * Qe);
      if (d.join === "round") {
        if (Ji) {
          m += round(k, S, k + Y * Qe, S + X * Qe, k + ee * Qe, S + te * Qe, u, true) + 2;
        } else {
          m += round(k, S, k - Y * le, S - X * le, k - ee * le, S - te * le, u, false) + 2;
        }
      } else {
        if (d.join === "miter" && Sw / I <= C) {
          if (Ji) {
            u.push(r_, Uh);
            u.push(r_, Uh);
          } else {
            u.push(Hh, t_);
            u.push(Hh, t_);
          }
          m += 2;
        }
      }
      u.push(k - ee * le, S - te * le);
      u.push(k + ee * Qe, S + te * Qe);
      m += 2;
    }
  }
  E = i[(p - 2) * 2];
  R = i[(p - 2) * 2 + 1];
  k = i[(p - 1) * 2];
  S = i[(p - 1) * 2 + 1];
  Y = -(R - S);
  X = E - k;
  oe = Math.sqrt(Y * Y + X * X);
  Y /= oe;
  X /= oe;
  Y *= w;
  X *= w;
  u.push(k - Y * le, S - X * le);
  u.push(k + Y * Qe, S + X * Qe);
  if (!b) {
    if (d.cap === "round") {
      m +=
        round(
          k - Y * (le - Qe) * 0.5,
          S - X * (le - Qe) * 0.5,
          k - Y * le,
          S - X * le,
          k + Y * Qe,
          S + X * Qe,
          u,
          false,
        ) + 2;
    } else {
      if (d.cap === "square") {
        m += square(k, S, Y, X, le, Qe, false, u);
      }
    }
  }
  let wt = 1e-4 * 1e-4;
  for (let q = v; q < m + v - 2; ++q) {
    E = u[q * 2];
    R = u[q * 2 + 1];
    k = u[(q + 1) * 2];
    S = u[(q + 1) * 2 + 1];
    G = u[(q + 2) * 2];
    z = u[(q + 2) * 2 + 1];
    !(Math.abs(E * (S - z) + k * (z - R) + G * (R - S)) < wt) && s.push(q, q + 1, q + 2);
  }
}
var initBuildLine = __esm(() => {
  "use strict";

  initGetOrientationOfPoints();
  initPoint();
  __name(square, "square");
  __name(round, "round");
  __name(buildLine, "buildLine");
});
