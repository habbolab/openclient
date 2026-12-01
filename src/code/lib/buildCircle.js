var buildCircle;
var buildEllipse;
var buildRoundedRectangle;
var initBuildCircle = __esm(() => {
  "use strict";

  initExtensions();
  buildCircle = {
    extension: { type: ExtensionType.ShapeBuilder, name: "circle" },
    build(i, e) {
      let t;
      let r;
      let a;
      let s;
      let o;
      let d;
      if (i.type === "circle") {
        let E = i;
        o = d = E.radius;
        if (o <= 0) return false;
        t = E.x;
        r = E.y;
        a = s = 0;
      } else if (i.type === "ellipse") {
        let E = i;
        o = E.halfWidth;
        d = E.halfHeight;
        if (o <= 0 || d <= 0) return false;
        t = E.x;
        r = E.y;
        a = s = 0;
      } else {
        let E = i;
        let R = E.width / 2;
        let k = E.height / 2;
        t = E.x + R;
        r = E.y + k;
        o = d = Math.max(0, Math.min(E.radius, Math.min(R, k)));
        a = R - o;
        s = k - d;
      }
      if (a < 0 || s < 0) return false;
      let c = Math.ceil(2.3 * Math.sqrt(o + d));
      let f = c * 8 + (a ? 4 : 0) + (s ? 4 : 0);
      if (f === 0) return false;
      if (c === 0) {
        e[0] = e[6] = t + a;
        e[1] = e[3] = r + s;
        e[2] = e[4] = t - a;
        e[5] = e[7] = r - s;
        return true;
      }
      let l = 0;
      let b = c * 4 + (a ? 2 : 0) + 2;
      let _ = b;
      let u = f;
      let p = a + o;
      let m = s;
      let v = t + p;
      let w = t - p;
      let I = r + m;
      e[l++] = v;
      e[l++] = I;
      e[--b] = I;
      e[--b] = w;
      if (s) {
        let E = r - m;
        e[_++] = w;
        e[_++] = E;
        e[--u] = E;
        e[--u] = v;
      }
      for (let E = 1; E < c; E++) {
        let R = (Math.PI / 2) * (E / c);
        let k = a + Math.cos(R) * o;
        let S = s + Math.sin(R) * d;
        let G = t + k;
        let z = t - k;
        let Y = r + S;
        let X = r - S;
        e[l++] = G;
        e[l++] = Y;
        e[--b] = Y;
        e[--b] = z;
        e[_++] = z;
        e[_++] = X;
        e[--u] = X;
        e[--u] = G;
      }
      p = a;
      m = s + d;
      v = t + p;
      w = t - p;
      I = r + m;
      let C = r - m;
      e[l++] = v;
      e[l++] = I;
      e[--u] = C;
      e[--u] = v;
      if (a) {
        e[l++] = w;
        e[l++] = I;
        e[--u] = C;
        e[--u] = w;
      }
      return true;
    },
    triangulate(i, e, t, r, a, s) {
      if (i.length === 0) return;
      let o = 0;
      let d = 0;
      for (let l = 0; l < i.length; l += 2) {
        o += i[l];
        d += i[l + 1];
      }
      o /= i.length / 2;
      d /= i.length / 2;
      let c = r;
      e[c * t] = o;
      e[c * t + 1] = d;
      let f = c++;
      for (let l = 0; l < i.length; l += 2) {
        e[c * t] = i[l];
        e[c * t + 1] = i[l + 1];
        if (l > 0) {
          a[s++] = c;
          a[s++] = f;
          a[s++] = c - 1;
        }
        c++;
      }
      a[s++] = f + 1;
      a[s++] = f;
      a[s++] = c - 1;
    },
  };
  buildEllipse = { ...buildCircle, extension: { ...buildCircle.extension, name: "ellipse" } };
  buildRoundedRectangle = { ...buildCircle, extension: { ...buildCircle.extension, name: "roundedRectangle" } };
});
