var draw = { line: line };
function getPathDefinition(i, e) {
  var t = e || new Path();
  return {
    configurable: true,
    get: __name(function () {
      if (typeof t == "function") {
        t = t();
      }
      return t;
    }, "get"),
    set: __name(function (r) {
      t = r;
    }, "set"),
  };
}
__name(getPathDefinition, "getPathDefinition");
function Glyph(i) {
  this.bindConstructorValues(i);
}
__name(Glyph, "Glyph");
Glyph.prototype.bindConstructorValues = function (i) {
  this.index = i.index || 0;
  this.name = i.name || null;
  this.unicode = i.unicode || void 0;
  this.unicodes = i.unicodes || i.unicode !== void 0 ? [i.unicode] : [];
  if ("xMin" in i) {
    this.xMin = i.xMin;
  }
  if ("yMin" in i) {
    this.yMin = i.yMin;
  }
  if ("xMax" in i) {
    this.xMax = i.xMax;
  }
  if ("yMax" in i) {
    this.yMax = i.yMax;
  }
  if ("advanceWidth" in i) {
    this.advanceWidth = i.advanceWidth;
  }
  Object.defineProperty(this, "path", getPathDefinition(this, i.path));
};
Glyph.prototype.addUnicode = function (i) {
  if (this.unicodes.length === 0) {
    this.unicode = i;
  }
  this.unicodes.push(i);
};
Glyph.prototype.getBoundingBox = function () {
  return this.path.getBoundingBox();
};
Glyph.prototype.getPath = function (i, e, t, r, a) {
  i = i !== void 0 ? i : 0;
  e = e !== void 0 ? e : 0;
  t = t !== void 0 ? t : 72;
  var s;
  var o;
  if (!r) {
    r = {};
  }
  var d = r.xScale;
  var c = r.yScale;
  if (r.hinting && a && a.hinting) {
    o = this.path && a.hinting.exec(this, t);
  }
  if (o) {
    s = a.hinting.getCommands(o);
    i = Math.round(i);
    e = Math.round(e);
    d = c = 1;
  } else {
    s = this.path.commands;
    var f = (1 / (this.path.unitsPerEm || 1e3)) * t;
    if (d === void 0) {
      d = f;
    }
    if (c === void 0) {
      c = f;
    }
  }
  for (var l = new Path(), b = 0; b < s.length; b += 1) {
    var _ = s[b];
    if (_.type === "M") {
      l.moveTo(i + _.x * d, e + -_.y * c);
    } else {
      if (_.type === "L") {
        l.lineTo(i + _.x * d, e + -_.y * c);
      } else {
        if (_.type === "Q") {
          l.quadraticCurveTo(i + _.x1 * d, e + -_.y1 * c, i + _.x * d, e + -_.y * c);
        } else {
          if (_.type === "C") {
            l.curveTo(i + _.x1 * d, e + -_.y1 * c, i + _.x2 * d, e + -_.y2 * c, i + _.x * d, e + -_.y * c);
          } else {
            if (_.type === "Z") {
              l.closePath();
            }
          }
        }
      }
    }
  }
  return l;
};
Glyph.prototype.getContours = function () {
  if (this.points === void 0) return [];
  for (var i = [], e = [], t = 0; t < this.points.length; t += 1) {
    var r = this.points[t];
    e.push(r);
    if (r.lastPointOfContour) {
      i.push(e);
      e = [];
    }
  }
  check.argument(e.length === 0, "There are still points left in the current contour.");
  return i;
};
Glyph.prototype.getMetrics = function () {
  for (var i = this.path.commands, e = [], t = [], r = 0; r < i.length; r += 1) {
    var a = i[r];
    if (a.type !== "Z") {
      e.push(a.x);
      t.push(a.y);
    }
    if (a.type === "Q" || a.type === "C") {
      e.push(a.x1);
      t.push(a.y1);
    }
    if (a.type === "C") {
      e.push(a.x2);
      t.push(a.y2);
    }
  }
  var s = {
    xMin: Math.min.apply(null, e),
    yMin: Math.min.apply(null, t),
    xMax: Math.max.apply(null, e),
    yMax: Math.max.apply(null, t),
    leftSideBearing: this.leftSideBearing,
  };
  if (!isFinite(s.xMin)) {
    s.xMin = 0;
  }
  if (!isFinite(s.xMax)) {
    s.xMax = this.advanceWidth;
  }
  if (!isFinite(s.yMin)) {
    s.yMin = 0;
  }
  if (!isFinite(s.yMax)) {
    s.yMax = 0;
  }
  s.rightSideBearing = this.advanceWidth - s.leftSideBearing - (s.xMax - s.xMin);
  return s;
};
Glyph.prototype.draw = function (i, e, t, r, a) {
  this.getPath(e, t, r, a).draw(i);
};
Glyph.prototype.drawPoints = function (i, e, t, r) {
  function a(b, _, u, p) {
    i.beginPath();
    for (var m = 0; m < b.length; m += 1) {
      i.moveTo(_ + b[m].x * p, u + b[m].y * p);
      i.arc(_ + b[m].x * p, u + b[m].y * p, 2, 0, Math.PI * 2, false);
    }
    i.closePath();
    i.fill();
  }
  __name(a, "drawCircles");
  e = e !== void 0 ? e : 0;
  t = t !== void 0 ? t : 0;
  r = r !== void 0 ? r : 24;
  for (var s = (1 / this.path.unitsPerEm) * r, o = [], d = [], c = this.path, f = 0; f < c.commands.length; f += 1) {
    var l = c.commands[f];
    if (l.x !== void 0) {
      o.push({ x: l.x, y: -l.y });
    }
    if (l.x1 !== void 0) {
      d.push({ x: l.x1, y: -l.y1 });
    }
    if (l.x2 !== void 0) {
      d.push({ x: l.x2, y: -l.y2 });
    }
  }
  i.fillStyle = "blue";
  a(o, e, t, s);
  i.fillStyle = "red";
  a(d, e, t, s);
};
Glyph.prototype.drawMetrics = function (i, e, t, r) {
  var a;
  e = e !== void 0 ? e : 0;
  t = t !== void 0 ? t : 0;
  r = r !== void 0 ? r : 24;
  a = (1 / this.path.unitsPerEm) * r;
  i.lineWidth = 1;
  i.strokeStyle = "black";
  draw.line(i, e, -1e4, e, 1e4);
  draw.line(i, -1e4, t, 1e4, t);
  var s = this.xMin || 0;
  var o = this.yMin || 0;
  var d = this.xMax || 0;
  var c = this.yMax || 0;
  var f = this.advanceWidth || 0;
  i.strokeStyle = "blue";
  draw.line(i, e + s * a, -1e4, e + s * a, 1e4);
  draw.line(i, e + d * a, -1e4, e + d * a, 1e4);
  draw.line(i, -1e4, t + -o * a, 1e4, t + -o * a);
  draw.line(i, -1e4, t + -c * a, 1e4, t + -c * a);
  i.strokeStyle = "green";
  draw.line(i, e + f * a, -1e4, e + f * a, 1e4);
};
function defineDependentProperty(i, e, t) {
  Object.defineProperty(i, e, {
    get: __name(function () {
      i.path;
      return i[t];
    }, "get"),
    set: __name(function (r) {
      i[t] = r;
    }, "set"),
    enumerable: true,
    configurable: true,
  });
}
__name(defineDependentProperty, "defineDependentProperty");
function GlyphSet(i, e) {
  this.font = i;
  this.glyphs = {};
  if (Array.isArray(e))
    for (var t = 0; t < e.length; t++) {
      var r = e[t];
      r.path.unitsPerEm = i.unitsPerEm;
      this.glyphs[t] = r;
    }
  this.length = (e && e.length) || 0;
}
__name(GlyphSet, "GlyphSet");
GlyphSet.prototype.get = function (i) {
  if (this.glyphs[i] === void 0) {
    this.font._push(i);
    if (typeof this.glyphs[i] == "function") {
      this.glyphs[i] = this.glyphs[i]();
    }
    var e = this.glyphs[i];
    var t = this.font._IndexToUnicodeMap[i];
    if (t) for (var r = 0; r < t.unicodes.length; r++) e.addUnicode(t.unicodes[r]);
    if (this.font.cffEncoding) {
      if (this.font.isCIDFont) {
        e.name = "gid" + i;
      } else {
        e.name = this.font.cffEncoding.charset[i];
      }
    } else {
      if (this.font.glyphNames.names) {
        e.name = this.font.glyphNames.glyphIndexToName(i);
      }
    }
    this.glyphs[i].advanceWidth = this.font._hmtxTableData[i].advanceWidth;
    this.glyphs[i].leftSideBearing = this.font._hmtxTableData[i].leftSideBearing;
  } else if (typeof this.glyphs[i] == "function") {
    this.glyphs[i] = this.glyphs[i]();
  }
  return this.glyphs[i];
};
GlyphSet.prototype.push = function (i, e) {
  this.glyphs[i] = e;
  this.length++;
};
function glyphLoader(i, e) {
  return new Glyph({ index: e, font: i });
}
__name(glyphLoader, "glyphLoader");
function ttfGlyphLoader(i, e, t, r, a, s) {
  return function () {
    var o = new Glyph({ index: e, font: i });
    o.path = function () {
      t(o, r, a);
      var d = s(i.glyphs, o);
      d.unitsPerEm = i.unitsPerEm;
      return d;
    };
    defineDependentProperty(o, "xMin", "_xMin");
    defineDependentProperty(o, "xMax", "_xMax");
    defineDependentProperty(o, "yMin", "_yMin");
    defineDependentProperty(o, "yMax", "_yMax");
    return o;
  };
}
__name(ttfGlyphLoader, "ttfGlyphLoader");
function cffGlyphLoader(i, e, t, r) {
  return function () {
    var a = new Glyph({ index: e, font: i });
    a.path = function () {
      var s = t(i, a, r);
      s.unitsPerEm = i.unitsPerEm;
      return s;
    };
    return a;
  };
}
__name(cffGlyphLoader, "cffGlyphLoader");
