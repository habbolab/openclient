var draw = { line: line };
function getPathDefinition(glyph, path) {
  var currentPath = path || new Path();
  return {
    configurable: true,
    get: __name(function () {
      if (typeof currentPath == "function") {
        currentPath = currentPath();
      }
      return currentPath;
    }, "get"),
    set: __name(function (value) {
      currentPath = value;
    }, "set"),
  };
}
__name(getPathDefinition, "getPathDefinition");
function Glyph(options) {
  this.bindConstructorValues(options);
}
__name(Glyph, "Glyph");
Glyph.prototype.bindConstructorValues = function (options) {
  this.index = options.index || 0;
  this.name = options.name || null;
  this.unicode = options.unicode || void 0;
  this.unicodes = options.unicodes || options.unicode !== void 0 ? [options.unicode] : [];
  if ("xMin" in options) {
    this.xMin = options.xMin;
  }
  if ("yMin" in options) {
    this.yMin = options.yMin;
  }
  if ("xMax" in options) {
    this.xMax = options.xMax;
  }
  if ("yMax" in options) {
    this.yMax = options.yMax;
  }
  if ("advanceWidth" in options) {
    this.advanceWidth = options.advanceWidth;
  }
  Object.defineProperty(this, "path", getPathDefinition(this, options.path));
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
Glyph.prototype.getPath = function (x, y, fontSize, options, font) {
  x = x !== void 0 ? x : 0;
  y = y !== void 0 ? y : 0;
  fontSize = fontSize !== void 0 ? fontSize : 72;
  var commands;
  var hintingState;
  if (!options) {
    options = {};
  }
  var xScale = options.xScale;
  var yScale = options.yScale;
  if (options.hinting && font && font.hinting) {
    hintingState = this.path && font.hinting.exec(this, fontSize);
  }
  if (hintingState) {
    commands = font.hinting.getCommands(hintingState);
    x = Math.round(x);
    y = Math.round(y);
    xScale = yScale = 1;
  } else {
    commands = this.path.commands;
    var scale = (1 / (this.path.unitsPerEm || 1e3)) * fontSize;
    if (xScale === void 0) {
      xScale = scale;
    }
    if (yScale === void 0) {
      yScale = scale;
    }
  }
  for (var path = new Path(), commandIndex = 0; commandIndex < commands.length; commandIndex += 1) {
    var command = commands[commandIndex];
    if (command.type === "M") {
      path.moveTo(x + command.x * xScale, y + -command.y * yScale);
    } else {
      if (command.type === "L") {
        path.lineTo(x + command.x * xScale, y + -command.y * yScale);
      } else {
        if (command.type === "Q") {
          path.quadraticCurveTo(
            x + command.x1 * xScale,
            y + -command.y1 * yScale,
            x + command.x * xScale,
            y + -command.y * yScale,
          );
        } else {
          if (command.type === "C") {
            path.curveTo(
              x + command.x1 * xScale,
              y + -command.y1 * yScale,
              x + command.x2 * xScale,
              y + -command.y2 * yScale,
              x + command.x * xScale,
              y + -command.y * yScale,
            );
          } else {
            if (command.type === "Z") {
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
  for (var contours = [], currentContour = [], pointIndex = 0; pointIndex < this.points.length; pointIndex += 1) {
    var point = this.points[pointIndex];
    currentContour.push(point);
    if (point.lastPointOfContour) {
      contours.push(currentContour);
      currentContour = [];
    }
  }
  check.argument(currentContour.length === 0, "There are still points left in the current contour.");
  return contours;
};
Glyph.prototype.getMetrics = function () {
  for (
    var commands = this.path.commands, xCoordinates = [], yCoordinates = [], commandIndex = 0;
    commandIndex < commands.length;
    commandIndex += 1
  ) {
    var command = commands[commandIndex];
    if (command.type !== "Z") {
      xCoordinates.push(command.x);
      yCoordinates.push(command.y);
    }
    if (command.type === "Q" || command.type === "C") {
      xCoordinates.push(command.x1);
      yCoordinates.push(command.y1);
    }
    if (command.type === "C") {
      xCoordinates.push(command.x2);
      yCoordinates.push(command.y2);
    }
  }
  var metrics = {
    xMin: Math.min.apply(null, xCoordinates),
    yMin: Math.min.apply(null, yCoordinates),
    xMax: Math.max.apply(null, xCoordinates),
    yMax: Math.max.apply(null, yCoordinates),
    leftSideBearing: this.leftSideBearing,
  };
  if (!isFinite(metrics.xMin)) {
    metrics.xMin = 0;
  }
  if (!isFinite(metrics.xMax)) {
    metrics.xMax = this.advanceWidth;
  }
  if (!isFinite(metrics.yMin)) {
    metrics.yMin = 0;
  }
  if (!isFinite(metrics.yMax)) {
    metrics.yMax = 0;
  }
  metrics.rightSideBearing = this.advanceWidth - metrics.leftSideBearing - (metrics.xMax - metrics.xMin);
  return metrics;
};
Glyph.prototype.draw = function (context, x, y, fontSize, options) {
  this.getPath(x, y, fontSize, options).draw(context);
};
Glyph.prototype.drawPoints = function (context, x, y, fontSize) {
  function drawCircles(points, x, y, pointScale) {
    context.beginPath();
    for (var pointIndex = 0; pointIndex < points.length; pointIndex += 1) {
      context.moveTo(x + points[pointIndex].x * pointScale, y + points[pointIndex].y * pointScale);
      context.arc(
        x + points[pointIndex].x * pointScale,
        y + points[pointIndex].y * pointScale,
        2,
        0,
        Math.PI * 2,
        false,
      );
    }
    context.closePath();
    context.fill();
  }
  __name(drawCircles, "drawCircles");
  x = x !== void 0 ? x : 0;
  y = y !== void 0 ? y : 0;
  fontSize = fontSize !== void 0 ? fontSize : 24;
  for (
    var scale = (1 / this.path.unitsPerEm) * fontSize,
      blueCircles = [],
      redCircles = [],
      path = this.path,
      commandIndex = 0;
    commandIndex < path.commands.length;
    commandIndex += 1
  ) {
    var command = path.commands[commandIndex];
    if (command.x !== void 0) {
      blueCircles.push({ x: command.x, y: -command.y });
    }
    if (command.x1 !== void 0) {
      redCircles.push({ x: command.x1, y: -command.y1 });
    }
    if (command.x2 !== void 0) {
      redCircles.push({ x: command.x2, y: -command.y2 });
    }
  }
  context.fillStyle = "blue";
  drawCircles(blueCircles, x, y, scale);
  context.fillStyle = "red";
  drawCircles(redCircles, x, y, scale);
};
Glyph.prototype.drawMetrics = function (context, x, y, fontSize) {
  var scale;
  x = x !== void 0 ? x : 0;
  y = y !== void 0 ? y : 0;
  fontSize = fontSize !== void 0 ? fontSize : 24;
  scale = (1 / this.path.unitsPerEm) * fontSize;
  context.lineWidth = 1;
  context.strokeStyle = "black";
  draw.line(context, x, -1e4, x, 1e4);
  draw.line(context, -1e4, y, 1e4, y);
  var xMin = this.xMin || 0;
  var yMin = this.yMin || 0;
  var xMax = this.xMax || 0;
  var yMax = this.yMax || 0;
  var advanceWidth = this.advanceWidth || 0;
  context.strokeStyle = "blue";
  draw.line(context, x + xMin * scale, -1e4, x + xMin * scale, 1e4);
  draw.line(context, x + xMax * scale, -1e4, x + xMax * scale, 1e4);
  draw.line(context, -1e4, y + -yMin * scale, 1e4, y + -yMin * scale);
  draw.line(context, -1e4, y + -yMax * scale, 1e4, y + -yMax * scale);
  context.strokeStyle = "green";
  draw.line(context, x + advanceWidth * scale, -1e4, x + advanceWidth * scale, 1e4);
};
function defineDependentProperty(glyph, property, backingField) {
  Object.defineProperty(glyph, property, {
    get: __name(function () {
      glyph.path;
      return glyph[backingField];
    }, "get"),
    set: __name(function (value) {
      glyph[backingField] = value;
    }, "set"),
    enumerable: true,
    configurable: true,
  });
}
__name(defineDependentProperty, "defineDependentProperty");
function GlyphSet(font, glyphs) {
  this.font = font;
  this.glyphs = {};
  if (Array.isArray(glyphs))
    for (var index = 0; index < glyphs.length; index++) {
      var glyph = glyphs[index];
      glyph.path.unitsPerEm = font.unitsPerEm;
      this.glyphs[index] = glyph;
    }
  this.length = (glyphs && glyphs.length) || 0;
}
__name(GlyphSet, "GlyphSet");
GlyphSet.prototype.get = function (index) {
  if (this.glyphs[index] === void 0) {
    this.font._push(index);
    if (typeof this.glyphs[index] == "function") {
      this.glyphs[index] = this.glyphs[index]();
    }
    var glyph = this.glyphs[index];
    var unicodeEntry = this.font._IndexToUnicodeMap[index];
    if (unicodeEntry)
      for (var unicodeIndex = 0; unicodeIndex < unicodeEntry.unicodes.length; unicodeIndex++)
        glyph.addUnicode(unicodeEntry.unicodes[unicodeIndex]);
    if (this.font.cffEncoding) {
      if (this.font.isCIDFont) {
        glyph.name = "gid" + index;
      } else {
        glyph.name = this.font.cffEncoding.charset[index];
      }
    } else {
      if (this.font.glyphNames.names) {
        glyph.name = this.font.glyphNames.glyphIndexToName(index);
      }
    }
    this.glyphs[index].advanceWidth = this.font._hmtxTableData[index].advanceWidth;
    this.glyphs[index].leftSideBearing = this.font._hmtxTableData[index].leftSideBearing;
  } else if (typeof this.glyphs[index] == "function") {
    this.glyphs[index] = this.glyphs[index]();
  }
  return this.glyphs[index];
};
GlyphSet.prototype.push = function (index, glyph) {
  this.glyphs[index] = glyph;
  this.length++;
};
function glyphLoader(font, index) {
  return new Glyph({ index, font });
}
__name(glyphLoader, "glyphLoader");
function ttfGlyphLoader(font, index, parseGlyph, data, position, buildPath) {
  return function () {
    var glyph = new Glyph({ index, font });
    glyph.path = function () {
      parseGlyph(glyph, data, position);
      var glyphPath = buildPath(font.glyphs, glyph);
      glyphPath.unitsPerEm = font.unitsPerEm;
      return glyphPath;
    };
    defineDependentProperty(glyph, "xMin", "_xMin");
    defineDependentProperty(glyph, "xMax", "_xMax");
    defineDependentProperty(glyph, "yMin", "_yMin");
    defineDependentProperty(glyph, "yMax", "_yMax");
    return glyph;
  };
}
__name(ttfGlyphLoader, "ttfGlyphLoader");
function cffGlyphLoader(font, index, parseCharString, charString) {
  return function () {
    var glyph = new Glyph({ index, font });
    glyph.path = function () {
      var glyphPath = parseCharString(font, glyph, charString);
      glyphPath.unitsPerEm = font.unitsPerEm;
      return glyphPath;
    };
    return glyph;
  };
}
__name(cffGlyphLoader, "cffGlyphLoader");
