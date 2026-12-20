function earcut(i, e, t = 2) {
  let r = e && e.length;
  let a = r ? e[0] * t : i.length;
  let s = linkedList(i, 0, a, t, true);
  let o = [];
  if (!s || s.next === s.prev) return o;
  let d;
  let c;
  let f;
  if (r) {
    s = eliminateHoles(i, e, s, t);
  }
  if (i.length > 80 * t) {
    d = i[0];
    c = i[1];
    let l = d;
    let b = c;
    for (let _ = t; _ < a; _ += t) {
      let u = i[_];
      let p = i[_ + 1];
      if (u < d) {
        d = u;
      }
      if (p < c) {
        c = p;
      }
      if (u > l) {
        l = u;
      }
      if (p > b) {
        b = p;
      }
    }
    f = Math.max(l - d, b - c);
    f = f !== 0 ? 32767 / f : 0;
  }
  earcutLinked(s, o, t, d, c, f, 0);
  return o;
}
function linkedList(i, e, t, r, a) {
  let s;
  if (a === signedArea(i, e, t, r) > 0) for (let o = e; o < t; o += r) s = insertNode((o / r) | 0, i[o], i[o + 1], s);
  else for (let o = t - r; o >= e; o -= r) s = insertNode((o / r) | 0, i[o], i[o + 1], s);
  if (s && equals(s, s.next)) {
    removeNode(s);
    s = s.next;
  }
  return s;
}
function filterPoints(i, e) {
  if (!i) return i;
  if (!e) {
    e = i;
  }
  let t = i;
  let r;
  do
    if (((r = false), !t.steiner && (equals(t, t.next) || area(t.prev, t, t.next) === 0))) {
      removeNode(t);
      t = e = t.prev;
      if (t === t.next) break;
      r = true;
    } else t = t.next;
  while (r || t !== e);
  return e;
}
function earcutLinked(i, e, t, r, a, s, o) {
  if (!i) return;
  if (!o && s) {
    indexCurve(i, r, a, s);
  }
  let d = i;
  for (; i.prev !== i.next;) {
    let prev = i.prev;
    let next = i.next;
    if (s ? isEarHashed(i, r, a, s) : isEar(i)) {
      e.push(prev.i, i.i, next.i);
      removeNode(i);
      i = next.next;
      d = next.next;
      continue;
    }
    i = next;
    if (i === d) {
      if (o) {
        if (o === 1) {
          i = cureLocalIntersections(filterPoints(i), e);
          earcutLinked(i, e, t, r, a, s, 2);
        } else {
          if (o === 2) {
            splitEarcut(i, e, t, r, a, s);
          }
        }
      } else {
        earcutLinked(filterPoints(i), e, t, r, a, s, 1);
      }
      break;
    }
  }
}
function isEar(i) {
  let prev = i.prev;
  let t = i;
  let next = i.next;
  if (area(prev, t, next) >= 0) return false;
  let a = prev.x;
  let s = t.x;
  let o = next.x;
  let d = prev.y;
  let c = t.y;
  let f = next.y;
  let l = Math.min(a, s, o);
  let b = Math.min(d, c, f);
  let _ = Math.max(a, s, o);
  let u = Math.max(d, c, f);
  let p = next.next;
  for (; p !== prev;) {
    if (
      p.x >= l &&
      p.x <= _ &&
      p.y >= b &&
      p.y <= u &&
      pointInTriangleExceptFirst(a, d, s, c, o, f, p.x, p.y) &&
      area(p.prev, p, p.next) >= 0
    )
      return false;
    p = p.next;
  }
  return true;
}
function isEarHashed(i, e, t, r) {
  let prev = i.prev;
  let s = i;
  let next = i.next;
  if (area(prev, s, next) >= 0) return false;
  let d = prev.x;
  let c = s.x;
  let f = next.x;
  let l = prev.y;
  let b = s.y;
  let _ = next.y;
  let u = Math.min(d, c, f);
  let p = Math.min(l, b, _);
  let m = Math.max(d, c, f);
  let v = Math.max(l, b, _);
  let w = zOrder(u, p, e, t, r);
  let I = zOrder(m, v, e, t, r);
  let C = i.prevZ;
  let W = i.nextZ;
  for (; C && C.z >= w && W && W.z <= I;) {
    if (
      (C.x >= u &&
        C.x <= m &&
        C.y >= p &&
        C.y <= v &&
        C !== prev &&
        C !== next &&
        pointInTriangleExceptFirst(d, l, c, b, f, _, C.x, C.y) &&
        area(C.prev, C, C.next) >= 0) ||
      ((C = C.prevZ),
      W.x >= u &&
        W.x <= m &&
        W.y >= p &&
        W.y <= v &&
        W !== prev &&
        W !== next &&
        pointInTriangleExceptFirst(d, l, c, b, f, _, W.x, W.y) &&
        area(W.prev, W, W.next) >= 0)
    )
      return false;
    W = W.nextZ;
  }
  for (; C && C.z >= w;) {
    if (
      C.x >= u &&
      C.x <= m &&
      C.y >= p &&
      C.y <= v &&
      C !== prev &&
      C !== next &&
      pointInTriangleExceptFirst(d, l, c, b, f, _, C.x, C.y) &&
      area(C.prev, C, C.next) >= 0
    )
      return false;
    C = C.prevZ;
  }
  for (; W && W.z <= I;) {
    if (
      W.x >= u &&
      W.x <= m &&
      W.y >= p &&
      W.y <= v &&
      W !== prev &&
      W !== next &&
      pointInTriangleExceptFirst(d, l, c, b, f, _, W.x, W.y) &&
      area(W.prev, W, W.next) >= 0
    )
      return false;
    W = W.nextZ;
  }
  return true;
}
function cureLocalIntersections(i, e) {
  let t = i;
  do {
    let prev = t.prev;
    let next = t.next.next;
    if (
      !equals(prev, next) &&
      intersects(prev, t, t.next, next) &&
      locallyInside(prev, next) &&
      locallyInside(next, prev)
    ) {
      e.push(prev.i, t.i, next.i);
      removeNode(t);
      removeNode(t.next);
      t = i = next;
    }
    t = t.next;
  } while (t !== i);
  return filterPoints(t);
}
function splitEarcut(i, e, t, r, a, s) {
  let o = i;
  do {
    let d = o.next.next;
    for (; d !== o.prev;) {
      if (o.i !== d.i && isValidDiagonal(o, d)) {
        let c = splitPolygon(o, d);
        o = filterPoints(o, o.next);
        c = filterPoints(c, c.next);
        earcutLinked(o, e, t, r, a, s, 0);
        earcutLinked(c, e, t, r, a, s, 0);
        return;
      }
      d = d.next;
    }
    o = o.next;
  } while (o !== i);
}
function eliminateHoles(i, e, t, r) {
  let a = [];
  for (let s = 0, length = e.length; s < length; s++) {
    let d = e[s] * r;
    let c = s < length - 1 ? e[s + 1] * r : i.length;
    let f = linkedList(i, d, c, r, false);
    if (f === f.next) {
      f.steiner = true;
    }
    a.push(getLeftmost(f));
  }
  a.sort(compareXYSlope);
  for (let i = 0; i < a.length; i++) t = eliminateHole(a[i], t);
  return t;
}
function compareXYSlope(i, e) {
  let t = i.x - e.x;
  if (t === 0 && ((t = i.y - e.y), t === 0)) {
    let r = (i.next.y - i.y) / (i.next.x - i.x);
    let a = (e.next.y - e.y) / (e.next.x - e.x);
    t = r - a;
  }
  return t;
}
function eliminateHole(i, e) {
  let holeBridge = findHoleBridge(i, e);
  if (!holeBridge) return e;
  let r = splitPolygon(holeBridge, i);
  filterPoints(r, r.next);
  return filterPoints(holeBridge, holeBridge.next);
}
function findHoleBridge(i, e) {
  let t = e;
  let r = i.x;
  let a = i.y;
  let s = -1 / 0;
  let o;
  if (equals(i, t)) return t;
  do {
    if (equals(i, t.next)) return t.next;
    if (a <= t.y && a >= t.next.y && t.next.y !== t.y) {
      let b = t.x + ((a - t.y) * (t.next.x - t.x)) / (t.next.y - t.y);
      if (b <= r && b > s && ((s = b), (o = t.x < t.next.x ? t : t.next), b === r)) return o;
    }
    t = t.next;
  } while (t !== e);
  if (!o) return null;
  let d = o;
  let c = o.x;
  let f = o.y;
  let l = 1 / 0;
  t = o;
  do {
    if (r >= t.x && t.x >= c && r !== t.x && pointInTriangle(a < f ? r : s, a, c, f, a < f ? s : r, a, t.x, t.y)) {
      let b = Math.abs(a - t.y) / (r - t.x);
      if (locallyInside(t, i) && (b < l || (b === l && (t.x > o.x || (t.x === o.x && sectorContainsSector(o, t)))))) {
        o = t;
        l = b;
      }
    }
    t = t.next;
  } while (t !== d);
  return o;
}
function sectorContainsSector(i, e) {
  return area(i.prev, i, e.prev) < 0 && area(e.next, i, i.next) < 0;
}
function indexCurve(i, e, t, r) {
  let a = i;
  do {
    if (a.z === 0) {
      a.z = zOrder(a.x, a.y, e, t, r);
    }
    a.prevZ = a.prev;
    a.nextZ = a.next;
    a = a.next;
  } while (a !== i);
  a.prevZ.nextZ = null;
  a.prevZ = null;
  sortLinked(a);
}
function sortLinked(i) {
  let e;
  let t = 1;
  do {
    let r = i;
    let a;
    i = null;
    let s = null;
    for (e = 0; r;) {
      e++;
      let o = r;
      let d = 0;
      for (let f = 0; f < t && (d++, (o = o.nextZ), !!o); f++);
      let c = t;
      for (; d > 0 || (c > 0 && o);) {
        if (d !== 0 && (c === 0 || !o || r.z <= o.z)) {
          a = r;
          r = r.nextZ;
          d--;
        } else {
          a = o;
          o = o.nextZ;
          c--;
        }
        if (s) {
          s.nextZ = a;
        } else {
          i = a;
        }
        a.prevZ = s;
        s = a;
      }
      r = o;
    }
    s.nextZ = null;
    t *= 2;
  } while (e > 1);
  return i;
}
function zOrder(i, e, t, r, a) {
  i = ((i - t) * a) | 0;
  e = ((e - r) * a) | 0;
  i = (i | (i << 8)) & 16711935;
  i = (i | (i << 4)) & 252645135;
  i = (i | (i << 2)) & 858993459;
  i = (i | (i << 1)) & 1431655765;
  e = (e | (e << 8)) & 16711935;
  e = (e | (e << 4)) & 252645135;
  e = (e | (e << 2)) & 858993459;
  e = (e | (e << 1)) & 1431655765;
  return i | (e << 1);
}
function getLeftmost(i) {
  let e = i;
  let t = i;
  do {
    if (e.x < t.x || (e.x === t.x && e.y < t.y)) {
      t = e;
    }
    e = e.next;
  } while (e !== i);
  return t;
}
function pointInTriangle(i, e, t, r, a, s, o, d) {
  return (
    (a - o) * (e - d) >= (i - o) * (s - d) &&
    (i - o) * (r - d) >= (t - o) * (e - d) &&
    (t - o) * (s - d) >= (a - o) * (r - d)
  );
}
function pointInTriangleExceptFirst(i, e, t, r, a, s, o, d) {
  return !(i === o && e === d) && pointInTriangle(i, e, t, r, a, s, o, d);
}
function isValidDiagonal(i, e) {
  return (
    i.next.i !== e.i &&
    i.prev.i !== e.i &&
    !intersectsPolygon(i, e) &&
    ((locallyInside(i, e) &&
      locallyInside(e, i) &&
      middleInside(i, e) &&
      (area(i.prev, i, e.prev) || area(i, e.prev, e))) ||
      (equals(i, e) && area(i.prev, i, i.next) > 0 && area(e.prev, e, e.next) > 0))
  );
}
function area(i, e, t) {
  return (e.y - i.y) * (t.x - e.x) - (e.x - i.x) * (t.y - e.y);
}
function equals(i, e) {
  return i.x === e.x && i.y === e.y;
}
function intersects(i, e, t, r) {
  let a = sign(area(i, e, t));
  let s = sign(area(i, e, r));
  let o = sign(area(t, r, i));
  let d = sign(area(t, r, e));
  return !!(
    (a !== s && o !== d) ||
    (a === 0 && onSegment(i, t, e)) ||
    (s === 0 && onSegment(i, r, e)) ||
    (o === 0 && onSegment(t, i, r)) ||
    (d === 0 && onSegment(t, e, r))
  );
}
function onSegment(i, e, t) {
  return (
    e.x <= Math.max(i.x, t.x) && e.x >= Math.min(i.x, t.x) && e.y <= Math.max(i.y, t.y) && e.y >= Math.min(i.y, t.y)
  );
}
function sign(i) {
  return i > 0 ? 1 : i < 0 ? -1 : 0;
}
function intersectsPolygon(i, e) {
  let t = i;
  do {
    if (t.i !== i.i && t.next.i !== i.i && t.i !== e.i && t.next.i !== e.i && intersects(t, t.next, i, e)) return true;
    t = t.next;
  } while (t !== i);
  return false;
}
function locallyInside(i, e) {
  return area(i.prev, i, i.next) < 0
    ? area(i, e, i.next) >= 0 && area(i, i.prev, e) >= 0
    : area(i, e, i.prev) < 0 || area(i, i.next, e) < 0;
}
function middleInside(i, e) {
  let t = i;
  let r = false;
  let a = (i.x + e.x) / 2;
  let s = (i.y + e.y) / 2;
  do {
    if (t.y > s != t.next.y > s && t.next.y !== t.y && a < ((t.next.x - t.x) * (s - t.y)) / (t.next.y - t.y) + t.x) {
      r = !r;
    }
    t = t.next;
  } while (t !== i);
  return r;
}
function splitPolygon(i, e) {
  let node = createNode(i.i, i.x, i.y);
  let node2 = createNode(e.i, e.x, e.y);
  let next = i.next;
  let prev = e.prev;
  i.next = e;
  e.prev = i;
  node.next = next;
  next.prev = node;
  node2.next = node;
  node.prev = node2;
  prev.next = node2;
  node2.prev = prev;
  return node2;
}
function insertNode(i, e, t, r) {
  let node = createNode(i, e, t);
  if (r) {
    node.next = r.next;
    node.prev = r;
    r.next.prev = node;
    r.next = node;
  } else {
    node.prev = node;
    node.next = node;
  }
  return node;
}
function removeNode(i) {
  i.next.prev = i.prev;
  i.prev.next = i.next;
  if (i.prevZ) {
    i.prevZ.nextZ = i.nextZ;
  }
  if (i.nextZ) {
    i.nextZ.prevZ = i.prevZ;
  }
}
function createNode(i, e, t) {
  return { i, x: e, y: t, prev: null, next: null, z: 0, prevZ: null, nextZ: null, steiner: false };
}
function signedArea(i, e, t, r) {
  let a = 0;
  for (let s = e, o = t - r; s < t; s += r) {
    a += (i[o] - i[s]) * (i[s + 1] + i[o + 1]);
    o = s;
  }
  return a;
}
var initEarcut = __esm(() => {
  "use strict";

  __name(earcut, "earcut");
  __name(linkedList, "linkedList");
  __name(filterPoints, "filterPoints");
  __name(earcutLinked, "earcutLinked");
  __name(isEar, "isEar");
  __name(isEarHashed, "isEarHashed");
  __name(cureLocalIntersections, "cureLocalIntersections");
  __name(splitEarcut, "splitEarcut");
  __name(eliminateHoles, "eliminateHoles");
  __name(compareXYSlope, "compareXYSlope");
  __name(eliminateHole, "eliminateHole");
  __name(findHoleBridge, "findHoleBridge");
  __name(sectorContainsSector, "sectorContainsSector");
  __name(indexCurve, "indexCurve");
  __name(sortLinked, "sortLinked");
  __name(zOrder, "zOrder");
  __name(getLeftmost, "getLeftmost");
  __name(pointInTriangle, "pointInTriangle");
  __name(pointInTriangleExceptFirst, "pointInTriangleExceptFirst");
  __name(isValidDiagonal, "isValidDiagonal");
  __name(area, "area");
  __name(equals, "equals");
  __name(intersects, "intersects");
  __name(onSegment, "onSegment");
  __name(sign, "sign");
  __name(intersectsPolygon, "intersectsPolygon");
  __name(locallyInside, "locallyInside");
  __name(middleInside, "middleInside");
  __name(splitPolygon, "splitPolygon");
  __name(insertNode, "insertNode");
  __name(removeNode, "removeNode");
  __name(createNode, "createNode");
  __name(signedArea, "signedArea");
});
