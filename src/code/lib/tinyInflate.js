var tinyInflate = tinf_uncompress;
function derive(i, e, t, r, a) {
  return (
    Math.pow(1 - a, 3) * i + 3 * Math.pow(1 - a, 2) * a * e + 3 * (1 - a) * Math.pow(a, 2) * t + Math.pow(a, 3) * r
  );
}
__name(derive, "derive");
function BoundingBox() {
  this.x1 = Number.NaN;
  this.y1 = Number.NaN;
  this.x2 = Number.NaN;
  this.y2 = Number.NaN;
}
__name(BoundingBox, "BoundingBox");
BoundingBox.prototype.isEmpty = function () {
  return isNaN(this.x1) || isNaN(this.y1) || isNaN(this.x2) || isNaN(this.y2);
};
BoundingBox.prototype.addPoint = function (i, e) {
  if (typeof i == "number") {
    if (isNaN(this.x1) || isNaN(this.x2)) {
      this.x1 = i;
      this.x2 = i;
    }
    if (i < this.x1) {
      this.x1 = i;
    }
    if (i > this.x2) {
      this.x2 = i;
    }
  }
  if (typeof e == "number") {
    if (isNaN(this.y1) || isNaN(this.y2)) {
      this.y1 = e;
      this.y2 = e;
    }
    if (e < this.y1) {
      this.y1 = e;
    }
    if (e > this.y2) {
      this.y2 = e;
    }
  }
};
BoundingBox.prototype.addX = function (i) {
  this.addPoint(i, null);
};
BoundingBox.prototype.addY = function (i) {
  this.addPoint(null, i);
};
BoundingBox.prototype.addBezier = function (i, e, t, r, a, s, o, d) {
  var c = [i, e];
  var f = [t, r];
  var l = [a, s];
  var b = [o, d];
  this.addPoint(i, e);
  this.addPoint(o, d);
  for (var _ = 0; _ <= 1; _++) {
    var u = 6 * c[_] - 12 * f[_] + 6 * l[_];
    var p = -3 * c[_] + 9 * f[_] - 9 * l[_] + 3 * b[_];
    var m = 3 * f[_] - 3 * c[_];
    if (p === 0) {
      if (u === 0) continue;
      var v = -m / u;
      if (0 < v && v < 1) {
        if (_ === 0) {
          this.addX(derive(c[_], f[_], l[_], b[_], v));
        }
        if (_ === 1) {
          this.addY(derive(c[_], f[_], l[_], b[_], v));
        }
      }
      continue;
    }
    var w = Math.pow(u, 2) - 4 * m * p;
    if (!(w < 0)) {
      var I = (-u + Math.sqrt(w)) / (2 * p);
      if (0 < I && I < 1) {
        if (_ === 0) {
          this.addX(derive(c[_], f[_], l[_], b[_], I));
        }
        if (_ === 1) {
          this.addY(derive(c[_], f[_], l[_], b[_], I));
        }
      }
      var C = (-u - Math.sqrt(w)) / (2 * p);
      if (0 < C && C < 1) {
        if (_ === 0) {
          this.addX(derive(c[_], f[_], l[_], b[_], C));
        }
        if (_ === 1) {
          this.addY(derive(c[_], f[_], l[_], b[_], C));
        }
      }
    }
  }
};
BoundingBox.prototype.addQuad = function (i, e, t, r, a, s) {
  var o = i + 0.6666666666666666 * (t - i);
  var d = e + (2 / 3) * (r - e);
  var c = o + (1 / 3) * (a - i);
  var f = d + (1 / 3) * (s - e);
  this.addBezier(i, e, o, d, c, f, a, s);
};
function Path() {
  this.commands = [];
  this.fill = "black";
  this.stroke = null;
  this.strokeWidth = 1;
}
__name(Path, "Path");
Path.prototype.moveTo = function (i, e) {
  this.commands.push({ type: "M", x: i, y: e });
};
Path.prototype.lineTo = function (i, e) {
  this.commands.push({ type: "L", x: i, y: e });
};
Path.prototype.curveTo = Path.prototype.bezierCurveTo = function (i, e, t, r, a, s) {
  this.commands.push({ type: "C", x1: i, y1: e, x2: t, y2: r, x: a, y: s });
};
Path.prototype.quadTo = Path.prototype.quadraticCurveTo = function (i, e, t, r) {
  this.commands.push({ type: "Q", x1: i, y1: e, x: t, y: r });
};
Path.prototype.close = Path.prototype.closePath = function () {
  this.commands.push({ type: "Z" });
};
Path.prototype.extend = function (i) {
  if (i.commands) i = i.commands;
  else if (i instanceof BoundingBox) {
    var e = i;
    this.moveTo(e.x1, e.y1);
    this.lineTo(e.x2, e.y1);
    this.lineTo(e.x2, e.y2);
    this.lineTo(e.x1, e.y2);
    this.close();
    return;
  }
  Array.prototype.push.apply(this.commands, i);
};
Path.prototype.getBoundingBox = function () {
  for (var boundingBox = new BoundingBox(), e = 0, t = 0, r = 0, a = 0, i = 0; i < this.commands.length; i++) {
    var o = this.commands[i];
    switch (o.type) {
      case "M":
        boundingBox.addPoint(o.x, o.y);
        e = r = o.x;
        t = a = o.y;
        break;
      case "L":
        boundingBox.addPoint(o.x, o.y);
        r = o.x;
        a = o.y;
        break;
      case "Q":
        boundingBox.addQuad(r, a, o.x1, o.y1, o.x, o.y);
        r = o.x;
        a = o.y;
        break;
      case "C":
        boundingBox.addBezier(r, a, o.x1, o.y1, o.x2, o.y2, o.x, o.y);
        r = o.x;
        a = o.y;
        break;
      case "Z":
        r = e;
        a = t;
        break;
      default:
        throw new Error("Unexpected path command " + o.type);
    }
  }
  if (boundingBox.isEmpty()) {
    boundingBox.addPoint(0, 0);
  }
  return boundingBox;
};
Path.prototype.draw = function (i) {
  i.beginPath();
  for (var e = 0; e < this.commands.length; e += 1) {
    var t = this.commands[e];
    if (t.type === "M") {
      i.moveTo(t.x, t.y);
    } else {
      if (t.type === "L") {
        i.lineTo(t.x, t.y);
      } else {
        if (t.type === "C") {
          i.bezierCurveTo(t.x1, t.y1, t.x2, t.y2, t.x, t.y);
        } else {
          if (t.type === "Q") {
            i.quadraticCurveTo(t.x1, t.y1, t.x, t.y);
          } else {
            if (t.type === "Z") {
              i.closePath();
            }
          }
        }
      }
    }
  }
  if (this.fill) {
    i.fillStyle = this.fill;
    i.fill();
  }
  if (this.stroke) {
    i.strokeStyle = this.stroke;
    i.lineWidth = this.strokeWidth;
    i.stroke();
  }
};
Path.prototype.toPathData = function (i) {
  i = i !== void 0 ? i : 2;
  function e(o) {
    return Math.round(o) === o ? "" + Math.round(o) : o.toFixed(i);
  }
  __name(e, "floatToString");
  function t() {
    for (var o = arguments, d = "", i = 0; i < arguments.length; i += 1) {
      var f = o[i];
      if (f >= 0 && i > 0) {
        d += " ";
      }
      d += e(f);
    }
    return d;
  }
  __name(t, "packValues");
  for (var r = "", a = 0; a < this.commands.length; a += 1) {
    var s = this.commands[a];
    if (s.type === "M") {
      r += "M" + t(s.x, s.y);
    } else {
      if (s.type === "L") {
        r += "L" + t(s.x, s.y);
      } else {
        if (s.type === "C") {
          r += "C" + t(s.x1, s.y1, s.x2, s.y2, s.x, s.y);
        } else {
          if (s.type === "Q") {
            r += "Q" + t(s.x1, s.y1, s.x, s.y);
          } else {
            if (s.type === "Z") {
              r += "Z";
            }
          }
        }
      }
    }
  }
  return r;
};
Path.prototype.toSVG = function (i) {
  var e = '<path d="';
  e += this.toPathData(i);
  e += '"';
  if (this.fill && this.fill !== "black") {
    if (this.fill === null) {
      e += ' fill="none"';
    } else {
      e += ' fill="' + this.fill + '"';
    }
  }
  if (this.stroke) {
    e += ' stroke="' + this.stroke + '" stroke-width="' + this.strokeWidth + '"';
  }
  e += "/>";
  return e;
};
Path.prototype.toDOMElement = function (i) {
  var e = this.toPathData(i);
  var elementNS = document.createElementNS("http://www.w3.org/2000/svg", "path");
  elementNS.setAttribute("d", e);
  return elementNS;
};
function fail(i) {
  throw new Error(i);
}
__name(fail, "fail");
function argument(i, e) {
  if (!i) {
    fail(e);
  }
}
__name(argument, "argument");
