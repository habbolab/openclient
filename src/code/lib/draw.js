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
Glyph.prototype.addUnicode = function (unicode) {
  if (this.unicodes.length === 0) {
    this.unicode = unicode;
  }
  this.unicodes.push(unicode);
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
  for (var path = new Path(), b = 0; b < s.length; b += 1) {
    var _ = s[b];
    if (_.type === "M") {
      path.moveTo(i + _.x * d, e + -_.y * c);
    } else {
      if (_.type === "L") {
        path.lineTo(i + _.x * d, e + -_.y * c);
      } else {
        if (_.type === "Q") {
          path.quadraticCurveTo(i + _.x1 * d, e + -_.y1 * c, i + _.x * d, e + -_.y * c);
        } else {
          if (_.type === "C") {
            path.curveTo(i + _.x1 * d, e + -_.y1 * c, i + _.x2 * d, e + -_.y2 * c, i + _.x * d, e + -_.y * c);
          } else {
            if (_.type === "Z") {
              path.closePath();
            }
          }
        }
      }
    }
  }
  return path;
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
  for (var commands = this.path.commands, e = [], t = [], i = 0; i < commands.length; i += 1) {
    var a = commands[i];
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
  for (
    var s = (1 / this.path.unitsPerEm) * r, o = [], d = [], path = this.path, f = 0;
    f < path.commands.length;
    f += 1
  ) {
    var l = path.commands[f];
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
  var xMin = this.xMin || 0;
  var yMin = this.yMin || 0;
  var xMax = this.xMax || 0;
  var yMax = this.yMax || 0;
  var advanceWidth = this.advanceWidth || 0;
  i.strokeStyle = "blue";
  draw.line(i, e + xMin * a, -1e4, e + xMin * a, 1e4);
  draw.line(i, e + xMax * a, -1e4, e + xMax * a, 1e4);
  draw.line(i, -1e4, t + -yMin * a, 1e4, t + -yMin * a);
  draw.line(i, -1e4, t + -yMax * a, 1e4, t + -yMax * a);
  i.strokeStyle = "green";
  draw.line(i, e + advanceWidth * a, -1e4, e + advanceWidth * a, 1e4);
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
function GlyphSet(font, e) {
  this.font = font;
  this.glyphs = {};
  if (Array.isArray(e))
    for (var i = 0; i < e.length; i++) {
      var r = e[i];
      r.path.unitsPerEm = font.unitsPerEm;
      this.glyphs[i] = r;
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
function glyphLoader(font, index) {
  return new Glyph({ index, font });
}
__name(glyphLoader, "glyphLoader");
function ttfGlyphLoader(i, index, t, r, a, s) {
  return function () {
    var glyph = new Glyph({ index, font: i });
    glyph.path = function () {
      t(glyph, r, a);
      var d = s(i.glyphs, glyph);
      d.unitsPerEm = i.unitsPerEm;
      return d;
    };
    defineDependentProperty(glyph, "xMin", "_xMin");
    defineDependentProperty(glyph, "xMax", "_xMax");
    defineDependentProperty(glyph, "yMin", "_yMin");
    defineDependentProperty(glyph, "yMax", "_yMax");
    return glyph;
  };
}
__name(ttfGlyphLoader, "ttfGlyphLoader");
function cffGlyphLoader(i, index, t, r) {
  return function () {
    var glyph = new Glyph({ index, font: i });
    glyph.path = function () {
      var s = t(i, glyph, r);
      s.unitsPerEm = i.unitsPerEm;
      return s;
    };
    return glyph;
  };
}
__name(cffGlyphLoader, "cffGlyphLoader");
