var roundSuper = __name(function (i) {
  var srPeriod = this.srPeriod;
  var srPhase = this.srPhase;
  var srThreshold = this.srThreshold;
  var a = 1;
  if (i < 0) {
    i = -i;
    a = -1;
  }
  i += srThreshold - srPhase;
  i = Math.trunc(i / srPeriod) * srPeriod;
  i += srPhase;
  return i < 0 ? srPhase * a : i * a;
}, "roundSuper");
var xUnitVector = {
  x: 1,
  y: 0,
  axis: "x",
  distance: __name(function (i, e, t, r) {
    return (t ? i.xo : i.x) - (r ? e.xo : e.x);
  }, "distance"),
  interpolate: __name(function (i, e, t, r) {
    var a;
    var s;
    var o;
    var d;
    var c;
    var f;
    var l;
    if (!r || r === this) {
      a = i.xo - e.xo;
      s = i.xo - t.xo;
      c = e.x - e.xo;
      f = t.x - t.xo;
      o = Math.abs(a);
      d = Math.abs(s);
      l = o + d;
      if (l === 0) {
        i.x = i.xo + (c + f) / 2;
        return;
      }
      i.x = i.xo + (c * d + f * o) / l;
      return;
    }
    a = r.distance(i, e, true, true);
    s = r.distance(i, t, true, true);
    c = r.distance(e, e, false, true);
    f = r.distance(t, t, false, true);
    o = Math.abs(a);
    d = Math.abs(s);
    l = o + d;
    if (l === 0) {
      xUnitVector.setRelative(i, i, (c + f) / 2, r, true);
      return;
    }
    xUnitVector.setRelative(i, i, (c * d + f * o) / l, r, true);
  }, "interpolate"),
  normalSlope: Number.NEGATIVE_INFINITY,
  setRelative: __name(function (i, e, t, r, a) {
    if (!r || r === this) {
      i.x = (a ? e.xo : e.x) + t;
      return;
    }
    var s = a ? e.xo : e.x;
    var o = a ? e.yo : e.y;
    var d = s + t * r.x;
    var c = o + t * r.y;
    i.x = d + (i.y - c) / r.normalSlope;
  }, "setRelative"),
  slope: 0,
  touch: __name(function (i) {
    i.xTouched = true;
  }, "touch"),
  touched: __name(function (i) {
    return i.xTouched;
  }, "touched"),
  untouch: __name(function (i) {
    i.xTouched = false;
  }, "untouch"),
};
var yUnitVector = {
  x: 0,
  y: 1,
  axis: "y",
  distance: __name(function (i, e, t, r) {
    return (t ? i.yo : i.y) - (r ? e.yo : e.y);
  }, "distance"),
  interpolate: __name(function (i, e, t, r) {
    var a;
    var s;
    var o;
    var d;
    var c;
    var f;
    var l;
    if (!r || r === this) {
      a = i.yo - e.yo;
      s = i.yo - t.yo;
      c = e.y - e.yo;
      f = t.y - t.yo;
      o = Math.abs(a);
      d = Math.abs(s);
      l = o + d;
      if (l === 0) {
        i.y = i.yo + (c + f) / 2;
        return;
      }
      i.y = i.yo + (c * d + f * o) / l;
      return;
    }
    a = r.distance(i, e, true, true);
    s = r.distance(i, t, true, true);
    c = r.distance(e, e, false, true);
    f = r.distance(t, t, false, true);
    o = Math.abs(a);
    d = Math.abs(s);
    l = o + d;
    if (l === 0) {
      yUnitVector.setRelative(i, i, (c + f) / 2, r, true);
      return;
    }
    yUnitVector.setRelative(i, i, (c * d + f * o) / l, r, true);
  }, "interpolate"),
  normalSlope: 0,
  setRelative: __name(function (i, e, t, r, a) {
    if (!r || r === this) {
      i.y = (a ? e.yo : e.y) + t;
      return;
    }
    var s = a ? e.xo : e.x;
    var o = a ? e.yo : e.y;
    var d = s + t * r.x;
    var c = o + t * r.y;
    i.y = c + r.normalSlope * (i.x - d);
  }, "setRelative"),
  slope: Number.POSITIVE_INFINITY,
  touch: __name(function (i) {
    i.yTouched = true;
  }, "touch"),
  touched: __name(function (i) {
    return i.yTouched;
  }, "touched"),
  untouch: __name(function (i) {
    i.yTouched = false;
  }, "untouch"),
};
Object.freeze(xUnitVector);
Object.freeze(yUnitVector);
function UnitVector(i, e) {
  this.x = i;
  this.y = e;
  this.axis = void 0;
  this.slope = e / i;
  this.normalSlope = -i / e;
  Object.freeze(this);
}
__name(UnitVector, "UnitVector");
UnitVector.prototype.distance = function (i, e, t, r) {
  return this.x * xUnitVector.distance(i, e, t, r) + this.y * yUnitVector.distance(i, e, t, r);
};
UnitVector.prototype.interpolate = function (i, e, t, r) {
  var a;
  var s;
  var o;
  var d;
  var c;
  var f;
  var l;
  o = r.distance(i, e, true, true);
  d = r.distance(i, t, true, true);
  a = r.distance(e, e, false, true);
  s = r.distance(t, t, false, true);
  c = Math.abs(o);
  f = Math.abs(d);
  l = c + f;
  if (l === 0) {
    this.setRelative(i, i, (a + s) / 2, r, true);
    return;
  }
  this.setRelative(i, i, (a * f + s * c) / l, r, true);
};
UnitVector.prototype.setRelative = function (i, e, t, r, a) {
  r = r || this;
  var s = a ? e.xo : e.x;
  var o = a ? e.yo : e.y;
  var d = s + t * r.x;
  var c = o + t * r.y;
  var normalSlope = r.normalSlope;
  var slope = this.slope;
  var b = i.x;
  var _ = i.y;
  i.x = (slope * b - normalSlope * d + c - _) / (slope - normalSlope);
  i.y = slope * (i.x - b) + _;
};
UnitVector.prototype.touch = function (i) {
  i.xTouched = true;
  i.yTouched = true;
};
function getUnitVector(i, e) {
  var t = Math.sqrt(i * i + e * e);
  i /= t;
  e /= t;
  return i === 1 && e === 0 ? xUnitVector : i === 0 && e === 1 ? yUnitVector : new UnitVector(i, e);
}
__name(getUnitVector, "getUnitVector");
function HPoint(i, e, lastPointOfContour, onCurve) {
  this.x = this.xo = Math.round(i * 64) / 64;
  this.y = this.yo = Math.round(e * 64) / 64;
  this.lastPointOfContour = lastPointOfContour;
  this.onCurve = onCurve;
  this.prevPointOnContour = void 0;
  this.nextPointOnContour = void 0;
  this.xTouched = false;
  this.yTouched = false;
  Object.preventExtensions(this);
}
__name(HPoint, "HPoint");
HPoint.prototype.nextTouched = function (i) {
  for (var e = this.nextPointOnContour; !i.touched(e) && e !== this;) e = e.nextPointOnContour;
  return e;
};
HPoint.prototype.prevTouched = function (i) {
  for (var e = this.prevPointOnContour; !i.touched(e) && e !== this;) e = e.prevPointOnContour;
  return e;
};
