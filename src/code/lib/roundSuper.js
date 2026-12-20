var roundSuper = __name(function (value) {
  var srPeriod = this.srPeriod;
  var srPhase = this.srPhase;
  var srThreshold = this.srThreshold;
  var sign = 1;
  if (value < 0) {
    value = -value;
    sign = -1;
  }
  value += srThreshold - srPhase;
  value = Math.trunc(value / srPeriod) * srPeriod;
  value += srPhase;
  return value < 0 ? srPhase * sign : value * sign;
}, "roundSuper");
var xUnitVector = {
  x: 1,
  y: 0,
  axis: "x",
  distance: __name(function (pointA, pointB, originalA, originalB) {
    return (originalA ? pointA.xo : pointA.x) - (originalB ? pointB.xo : pointB.x);
  }, "distance"),
  interpolate: __name(function (point, referenceA, referenceB, vector) {
    var distanceA;
    var distanceB;
    var absDistanceA;
    var absDistanceB;
    var shiftA;
    var shiftB;
    var totalDistance;
    if (!vector || vector === this) {
      distanceA = point.xo - referenceA.xo;
      distanceB = point.xo - referenceB.xo;
      shiftA = referenceA.x - referenceA.xo;
      shiftB = referenceB.x - referenceB.xo;
      absDistanceA = Math.abs(distanceA);
      absDistanceB = Math.abs(distanceB);
      totalDistance = absDistanceA + absDistanceB;
      if (totalDistance === 0) {
        point.x = point.xo + (shiftA + shiftB) / 2;
        return;
      }
      point.x = point.xo + (shiftA * absDistanceB + shiftB * absDistanceA) / totalDistance;
      return;
    }
    distanceA = vector.distance(point, referenceA, true, true);
    distanceB = vector.distance(point, referenceB, true, true);
    shiftA = vector.distance(referenceA, referenceA, false, true);
    shiftB = vector.distance(referenceB, referenceB, false, true);
    absDistanceA = Math.abs(distanceA);
    absDistanceB = Math.abs(distanceB);
    totalDistance = absDistanceA + absDistanceB;
    if (totalDistance === 0) {
      xUnitVector.setRelative(point, point, (shiftA + shiftB) / 2, vector, true);
      return;
    }
    xUnitVector.setRelative(
      point,
      point,
      (shiftA * absDistanceB + shiftB * absDistanceA) / totalDistance,
      vector,
      true,
    );
  }, "interpolate"),
  normalSlope: Number.NEGATIVE_INFINITY,
  setRelative: __name(function (point, source, offset, vector, useOriginal) {
    if (!vector || vector === this) {
      point.x = (useOriginal ? source.xo : source.x) + offset;
      return;
    }
    var baseX = useOriginal ? source.xo : source.x;
    var baseY = useOriginal ? source.yo : source.y;
    var targetX = baseX + offset * vector.x;
    var targetY = baseY + offset * vector.y;
    point.x = targetX + (point.y - targetY) / vector.normalSlope;
  }, "setRelative"),
  slope: 0,
  touch: __name(function (point) {
    point.xTouched = true;
  }, "touch"),
  touched: __name(function (point) {
    return point.xTouched;
  }, "touched"),
  untouch: __name(function (point) {
    point.xTouched = false;
  }, "untouch"),
};
var yUnitVector = {
  x: 0,
  y: 1,
  axis: "y",
  distance: __name(function (pointA, pointB, originalA, originalB) {
    return (originalA ? pointA.yo : pointA.y) - (originalB ? pointB.yo : pointB.y);
  }, "distance"),
  interpolate: __name(function (point, referenceA, referenceB, vector) {
    var distanceA;
    var distanceB;
    var absDistanceA;
    var absDistanceB;
    var shiftA;
    var shiftB;
    var totalDistance;
    if (!vector || vector === this) {
      distanceA = point.yo - referenceA.yo;
      distanceB = point.yo - referenceB.yo;
      shiftA = referenceA.y - referenceA.yo;
      shiftB = referenceB.y - referenceB.yo;
      absDistanceA = Math.abs(distanceA);
      absDistanceB = Math.abs(distanceB);
      totalDistance = absDistanceA + absDistanceB;
      if (totalDistance === 0) {
        point.y = point.yo + (shiftA + shiftB) / 2;
        return;
      }
      point.y = point.yo + (shiftA * absDistanceB + shiftB * absDistanceA) / totalDistance;
      return;
    }
    distanceA = vector.distance(point, referenceA, true, true);
    distanceB = vector.distance(point, referenceB, true, true);
    shiftA = vector.distance(referenceA, referenceA, false, true);
    shiftB = vector.distance(referenceB, referenceB, false, true);
    absDistanceA = Math.abs(distanceA);
    absDistanceB = Math.abs(distanceB);
    totalDistance = absDistanceA + absDistanceB;
    if (totalDistance === 0) {
      yUnitVector.setRelative(point, point, (shiftA + shiftB) / 2, vector, true);
      return;
    }
    yUnitVector.setRelative(
      point,
      point,
      (shiftA * absDistanceB + shiftB * absDistanceA) / totalDistance,
      vector,
      true,
    );
  }, "interpolate"),
  normalSlope: 0,
  setRelative: __name(function (point, source, offset, vector, useOriginal) {
    if (!vector || vector === this) {
      point.y = (useOriginal ? source.yo : source.y) + offset;
      return;
    }
    var baseX = useOriginal ? source.xo : source.x;
    var baseY = useOriginal ? source.yo : source.y;
    var targetX = baseX + offset * vector.x;
    var targetY = baseY + offset * vector.y;
    point.y = targetY + vector.normalSlope * (point.x - targetX);
  }, "setRelative"),
  slope: Number.POSITIVE_INFINITY,
  touch: __name(function (point) {
    point.yTouched = true;
  }, "touch"),
  touched: __name(function (point) {
    return point.yTouched;
  }, "touched"),
  untouch: __name(function (point) {
    point.yTouched = false;
  }, "untouch"),
};
Object.freeze(xUnitVector);
Object.freeze(yUnitVector);
function UnitVector(unitX, unitY) {
  this.x = unitX;
  this.y = unitY;
  this.axis = void 0;
  this.slope = unitY / unitX;
  this.normalSlope = -unitX / unitY;
  Object.freeze(this);
}
__name(UnitVector, "UnitVector");
UnitVector.prototype.distance = function (pointA, pointB, originalA, originalB) {
  return (
    this.x * xUnitVector.distance(pointA, pointB, originalA, originalB) +
    this.y * yUnitVector.distance(pointA, pointB, originalA, originalB)
  );
};
UnitVector.prototype.interpolate = function (point, referenceA, referenceB, vector) {
  var shiftA;
  var shiftB;
  var distanceA;
  var distanceB;
  var absDistanceA;
  var absDistanceB;
  var totalDistance;
  distanceA = vector.distance(point, referenceA, true, true);
  distanceB = vector.distance(point, referenceB, true, true);
  shiftA = vector.distance(referenceA, referenceA, false, true);
  shiftB = vector.distance(referenceB, referenceB, false, true);
  absDistanceA = Math.abs(distanceA);
  absDistanceB = Math.abs(distanceB);
  totalDistance = absDistanceA + absDistanceB;
  if (totalDistance === 0) {
    this.setRelative(point, point, (shiftA + shiftB) / 2, vector, true);
    return;
  }
  this.setRelative(point, point, (shiftA * absDistanceB + shiftB * absDistanceA) / totalDistance, vector, true);
};
UnitVector.prototype.setRelative = function (point, source, offset, vector, useOriginal) {
  vector = vector || this;
  var baseX = useOriginal ? source.xo : source.x;
  var baseY = useOriginal ? source.yo : source.y;
  var targetX = baseX + offset * vector.x;
  var targetY = baseY + offset * vector.y;
  var normalSlope = vector.normalSlope;
  var slope = this.slope;
  var pointX = point.x;
  var pointY = point.y;
  point.x = (slope * pointX - normalSlope * targetX + targetY - pointY) / (slope - normalSlope);
  point.y = slope * (point.x - pointX) + pointY;
};
UnitVector.prototype.touch = function (point) {
  point.xTouched = true;
  point.yTouched = true;
};
function getUnitVector(vectorX, vectorY) {
  var length = Math.sqrt(vectorX * vectorX + vectorY * vectorY);
  vectorX /= length;
  vectorY /= length;
  return vectorX === 1 && vectorY === 0
    ? xUnitVector
    : vectorX === 0 && vectorY === 1
      ? yUnitVector
      : new UnitVector(vectorX, vectorY);
}
__name(getUnitVector, "getUnitVector");
function HPoint(rawX, rawY, lastPointOfContour, onCurve) {
  this.x = this.xo = Math.round(rawX * 64) / 64;
  this.y = this.yo = Math.round(rawY * 64) / 64;
  this.lastPointOfContour = lastPointOfContour;
  this.onCurve = onCurve;
  this.prevPointOnContour = void 0;
  this.nextPointOnContour = void 0;
  this.xTouched = false;
  this.yTouched = false;
  Object.preventExtensions(this);
}
__name(HPoint, "HPoint");
HPoint.prototype.nextTouched = function (vector) {
  for (var point = this.nextPointOnContour; !vector.touched(point) && point !== this;) point = point.nextPointOnContour;
  return point;
};
HPoint.prototype.prevTouched = function (vector) {
  for (var point = this.prevPointOnContour; !vector.touched(point) && point !== this;) point = point.prevPointOnContour;
  return point;
};
