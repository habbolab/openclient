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
  let point = new Point(i[0], i[1]);
  let point2 = new Point(i[i.length - 2], i[i.length - 1]);
  let b = r;
  let _ = Math.abs(point.x - point2.x) < o && Math.abs(point.y - point2.y) < o;
  if (b) {
    i = i.slice();
    if (_) {
      i.pop();
      i.pop();
      point2.set(i[i.length - 2], i[i.length - 1]);
    }
    let q = (point.x + point2.x) * 0.5;
    let pe = (point2.y + point.y) * 0.5;
    i.unshift(q, pe);
    i.push(q, pe);
  }
  let u = a;
  let p = i.length / 2;
  let m = i.length;
  let v = u.length / 2;
  let w = d.width / 2;
  let I = w * w;
  let C = d.miterLimit * d.miterLimit;
  let W = i[0];
  let T = i[1];
  let k = i[2];
  let S = i[3];
  let V = 0;
  let z = 0;
  let X = -(T - S);
  let Y = W - k;
  let te = 0;
  let J = 0;
  let ce = Math.sqrt(X * X + Y * Y);
  X /= ce;
  Y /= ce;
  X *= w;
  Y *= w;
  let Ue = c;
  let me = (1 - Ue) * 2;
  let Ye = Ue * 2;
  if (!b) {
    if (d.cap === "round") {
      m +=
        round(
          W - X * (me - Ye) * 0.5,
          T - Y * (me - Ye) * 0.5,
          W - X * me,
          T - Y * me,
          W + X * Ye,
          T + Y * Ye,
          u,
          true,
        ) + 2;
    } else {
      if (d.cap === "square") {
        m += square(W, T, X, Y, me, Ye, true, u);
      }
    }
  }
  u.push(W - X * me, T - Y * me);
  u.push(W + X * Ye, T + Y * Ye);
  for (let q = 1; q < p - 1; ++q) {
    W = i[(q - 1) * 2];
    T = i[(q - 1) * 2 + 1];
    k = i[q * 2];
    S = i[q * 2 + 1];
    V = i[(q + 1) * 2];
    z = i[(q + 1) * 2 + 1];
    X = -(T - S);
    Y = W - k;
    ce = Math.sqrt(X * X + Y * Y);
    X /= ce;
    Y /= ce;
    X *= w;
    Y *= w;
    te = -(S - z);
    J = k - V;
    ce = Math.sqrt(te * te + J * J);
    te /= ce;
    J /= ce;
    te *= w;
    J *= w;
    let pe = k - W;
    let De = T - S;
    let Oe = k - V;
    let Ae = z - S;
    let wr = pe * Oe + De * Ae;
    let pr = De * Oe - Ae * pe;
    let na = pr < 0;
    if (Math.abs(pr) < 0.001 * Math.abs(wr)) {
      u.push(k - X * me, S - Y * me);
      u.push(k + X * Ye, S + Y * Ye);
      if (wr >= 0) {
        if (d.join === "round") {
          m += round(k, S, k - X * me, S - Y * me, k - te * me, S - J * me, u, false) + 4;
        } else {
          m += 2;
        }
        u.push(k - te * Ye, S - J * Ye);
        u.push(k + te * me, S + J * me);
      }
      continue;
    }
    let Ws = (-X + W) * (-Y + S) - (-X + k) * (-Y + T);
    let Bo = (-te + V) * (-J + S) - (-te + k) * (-J + z);
    let bb = (pe * Bo - Oe * Ws) / pr;
    let J2 = (Ae * Ws - De * Bo) / pr;
    let py = (bb - k) * (bb - k) + (J2 - S) * (J2 - S);
    let f0 = k + (bb - k) * me;
    let m_ = S + (J2 - S) * me;
    let g_ = k - (bb - k) * Ye;
    let l0 = S - (J2 - S) * Ye;
    let L9 = Math.min(pe * pe + De * De, Oe * Oe + Ae * Ae);
    let e3 = na ? me : Ye;
    let EJ = L9 + e3 * e3 * I;
    if (py <= EJ) {
      if (d.join === "bevel" || py / I > C) {
        if (na) {
          u.push(f0, m_);
          u.push(k + X * Ye, S + Y * Ye);
          u.push(f0, m_);
          u.push(k + te * Ye, S + J * Ye);
        } else {
          u.push(k - X * me, S - Y * me);
          u.push(g_, l0);
          u.push(k - te * me, S - J * me);
          u.push(g_, l0);
        }
        m += 2;
      } else {
        if (d.join === "round") {
          if (na) {
            u.push(f0, m_);
            u.push(k + X * Ye, S + Y * Ye);
            m += round(k, S, k + X * Ye, S + Y * Ye, k + te * Ye, S + J * Ye, u, true) + 4;
            u.push(f0, m_);
            u.push(k + te * Ye, S + J * Ye);
          } else {
            u.push(k - X * me, S - Y * me);
            u.push(g_, l0);
            m += round(k, S, k - X * me, S - Y * me, k - te * me, S - J * me, u, false) + 4;
            u.push(k - te * me, S - J * me);
            u.push(g_, l0);
          }
        } else {
          u.push(f0, m_);
          u.push(g_, l0);
        }
      }
    } else {
      u.push(k - X * me, S - Y * me);
      u.push(k + X * Ye, S + Y * Ye);
      if (d.join === "round") {
        if (na) {
          m += round(k, S, k + X * Ye, S + Y * Ye, k + te * Ye, S + J * Ye, u, true) + 2;
        } else {
          m += round(k, S, k - X * me, S - Y * me, k - te * me, S - J * me, u, false) + 2;
        }
      } else {
        if (d.join === "miter" && py / I <= C) {
          if (na) {
            u.push(g_, l0);
            u.push(g_, l0);
          } else {
            u.push(f0, m_);
            u.push(f0, m_);
          }
          m += 2;
        }
      }
      u.push(k - te * me, S - J * me);
      u.push(k + te * Ye, S + J * Ye);
      m += 2;
    }
  }
  W = i[(p - 2) * 2];
  T = i[(p - 2) * 2 + 1];
  k = i[(p - 1) * 2];
  S = i[(p - 1) * 2 + 1];
  X = -(T - S);
  Y = W - k;
  ce = Math.sqrt(X * X + Y * Y);
  X /= ce;
  Y /= ce;
  X *= w;
  Y *= w;
  u.push(k - X * me, S - Y * me);
  u.push(k + X * Ye, S + Y * Ye);
  if (!b) {
    if (d.cap === "round") {
      m +=
        round(
          k - X * (me - Ye) * 0.5,
          S - Y * (me - Ye) * 0.5,
          k - X * me,
          S - Y * me,
          k + X * Ye,
          S + Y * Ye,
          u,
          false,
        ) + 2;
    } else {
      if (d.cap === "square") {
        m += square(k, S, X, Y, me, Ye, false, u);
      }
    }
  }
  let Ct = 1e-4 * 1e-4;
  for (let i = v; i < m + v - 2; ++i) {
    W = u[i * 2];
    T = u[i * 2 + 1];
    k = u[(i + 1) * 2];
    S = u[(i + 1) * 2 + 1];
    V = u[(i + 2) * 2];
    z = u[(i + 2) * 2 + 1];
    !(Math.abs(W * (S - z) + k * (z - T) + V * (T - S)) < Ct) && s.push(i, i + 1, i + 2);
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
