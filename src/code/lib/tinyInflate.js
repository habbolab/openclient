var tinyInflate = tinf_uncompress;
function derive(start, control1, control2, end, progress) {
  return (
    Math.pow(1 - progress, 3) * start +
    3 * Math.pow(1 - progress, 2) * progress * control1 +
    3 * (1 - progress) * Math.pow(progress, 2) * control2 +
    Math.pow(progress, 3) * end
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
BoundingBox.prototype.addPoint = function (x, y) {
  if (typeof x == "number") {
    if (isNaN(this.x1) || isNaN(this.x2)) {
      this.x1 = x;
      this.x2 = x;
    }
    if (x < this.x1) {
      this.x1 = x;
    }
    if (x > this.x2) {
      this.x2 = x;
    }
  }
  if (typeof y == "number") {
    if (isNaN(this.y1) || isNaN(this.y2)) {
      this.y1 = y;
      this.y2 = y;
    }
    if (y < this.y1) {
      this.y1 = y;
    }
    if (y > this.y2) {
      this.y2 = y;
    }
  }
};
BoundingBox.prototype.addX = function (x) {
  this.addPoint(x, null);
};
BoundingBox.prototype.addY = function (y) {
  this.addPoint(null, y);
};
BoundingBox.prototype.addBezier = function (startX, startY, control1X, control1Y, control2X, control2Y, endX, endY) {
  var startCoords = [startX, startY];
  var control1Coords = [control1X, control1Y];
  var control2Coords = [control2X, control2Y];
  var endCoords = [endX, endY];
  this.addPoint(startX, startY);
  this.addPoint(endX, endY);
  for (var axis = 0; axis <= 1; axis++) {
    var coeffB = 6 * startCoords[axis] - 12 * control1Coords[axis] + 6 * control2Coords[axis];
    var coeffA = -3 * startCoords[axis] + 9 * control1Coords[axis] - 9 * control2Coords[axis] + 3 * endCoords[axis];
    var coeffC = 3 * control1Coords[axis] - 3 * startCoords[axis];
    if (coeffA === 0) {
      if (coeffB === 0) continue;
      var root = -coeffC / coeffB;
      if (0 < root && root < 1) {
        if (axis === 0) {
          this.addX(derive(startCoords[axis], control1Coords[axis], control2Coords[axis], endCoords[axis], root));
        }
        if (axis === 1) {
          this.addY(derive(startCoords[axis], control1Coords[axis], control2Coords[axis], endCoords[axis], root));
        }
      }
      continue;
    }
    var discriminant = Math.pow(coeffB, 2) - 4 * coeffC * coeffA;
    if (!(discriminant < 0)) {
      var root1 = (-coeffB + Math.sqrt(discriminant)) / (2 * coeffA);
      if (0 < root1 && root1 < 1) {
        if (axis === 0) {
          this.addX(derive(startCoords[axis], control1Coords[axis], control2Coords[axis], endCoords[axis], root1));
        }
        if (axis === 1) {
          this.addY(derive(startCoords[axis], control1Coords[axis], control2Coords[axis], endCoords[axis], root1));
        }
      }
      var root2 = (-coeffB - Math.sqrt(discriminant)) / (2 * coeffA);
      if (0 < root2 && root2 < 1) {
        if (axis === 0) {
          this.addX(derive(startCoords[axis], control1Coords[axis], control2Coords[axis], endCoords[axis], root2));
        }
        if (axis === 1) {
          this.addY(derive(startCoords[axis], control1Coords[axis], control2Coords[axis], endCoords[axis], root2));
        }
      }
    }
  }
};
BoundingBox.prototype.addQuad = function (startX, startY, controlX, controlY, endX, endY) {
  var control1X = startX + 0.6666666666666666 * (controlX - startX);
  var control1Y = startY + (2 / 3) * (controlY - startY);
  var control2X = control1X + (1 / 3) * (endX - startX);
  var control2Y = control1Y + (1 / 3) * (endY - startY);
  this.addBezier(startX, startY, control1X, control1Y, control2X, control2Y, endX, endY);
};
function Path() {
  this.commands = [];
  this.fill = "black";
  this.stroke = null;
  this.strokeWidth = 1;
}
__name(Path, "Path");
Path.prototype.moveTo = function (x, y) {
  this.commands.push({ type: "M", x, y });
};
Path.prototype.lineTo = function (x, y) {
  this.commands.push({ type: "L", x, y });
};
Path.prototype.curveTo = Path.prototype.bezierCurveTo = function (control1X, control1Y, control2X, control2Y, x, y) {
  this.commands.push({ type: "C", x1: control1X, y1: control1Y, x2: control2X, y2: control2Y, x, y });
};
Path.prototype.quadTo = Path.prototype.quadraticCurveTo = function (controlX, controlY, x, y) {
  this.commands.push({ type: "Q", x1: controlX, y1: controlY, x, y });
};
Path.prototype.close = Path.prototype.closePath = function () {
  this.commands.push({ type: "Z" });
};
Path.prototype.extend = function (source) {
  if (source.commands) source = source.commands;
  else if (source instanceof BoundingBox) {
    var boundingBox = source;
    this.moveTo(boundingBox.x1, boundingBox.y1);
    this.lineTo(boundingBox.x2, boundingBox.y1);
    this.lineTo(boundingBox.x2, boundingBox.y2);
    this.lineTo(boundingBox.x1, boundingBox.y2);
    this.close();
    return;
  }
  Array.prototype.push.apply(this.commands, source);
};
Path.prototype.getBoundingBox = function () {
  for (
    var boundingBox = new BoundingBox(), startX = 0, startY = 0, currentX = 0, currentY = 0, i = 0;
    i < this.commands.length;
    i++
  ) {
    var command = this.commands[i];
    switch (command.type) {
      case "M":
        boundingBox.addPoint(command.x, command.y);
        startX = currentX = command.x;
        startY = currentY = command.y;
        break;
      case "L":
        boundingBox.addPoint(command.x, command.y);
        currentX = command.x;
        currentY = command.y;
        break;
      case "Q":
        boundingBox.addQuad(currentX, currentY, command.x1, command.y1, command.x, command.y);
        currentX = command.x;
        currentY = command.y;
        break;
      case "C":
        boundingBox.addBezier(currentX, currentY, command.x1, command.y1, command.x2, command.y2, command.x, command.y);
        currentX = command.x;
        currentY = command.y;
        break;
      case "Z":
        currentX = startX;
        currentY = startY;
        break;
      default:
        throw new Error("Unexpected path command " + command.type);
    }
  }
  if (boundingBox.isEmpty()) {
    boundingBox.addPoint(0, 0);
  }
  return boundingBox;
};
Path.prototype.draw = function (context) {
  context.beginPath();
  for (var i = 0; i < this.commands.length; i += 1) {
    var command = this.commands[i];
    if (command.type === "M") {
      context.moveTo(command.x, command.y);
    } else {
      if (command.type === "L") {
        context.lineTo(command.x, command.y);
      } else {
        if (command.type === "C") {
          context.bezierCurveTo(command.x1, command.y1, command.x2, command.y2, command.x, command.y);
        } else {
          if (command.type === "Q") {
            context.quadraticCurveTo(command.x1, command.y1, command.x, command.y);
          } else {
            if (command.type === "Z") {
              context.closePath();
            }
          }
        }
      }
    }
  }
  if (this.fill) {
    context.fillStyle = this.fill;
    context.fill();
  }
  if (this.stroke) {
    context.strokeStyle = this.stroke;
    context.lineWidth = this.strokeWidth;
    context.stroke();
  }
};
Path.prototype.toPathData = function (decimalPlaces) {
  decimalPlaces = decimalPlaces !== void 0 ? decimalPlaces : 2;
  function floatToString(value) {
    return Math.round(value) === value ? "" + Math.round(value) : value.toFixed(decimalPlaces);
  }
  __name(floatToString, "floatToString");
  function packValues() {
    for (var args = arguments, result = "", i = 0; i < arguments.length; i += 1) {
      var value = args[i];
      if (value >= 0 && i > 0) {
        result += " ";
      }
      result += floatToString(value);
    }
    return result;
  }
  __name(packValues, "packValues");
  for (var pathData = "", i = 0; i < this.commands.length; i += 1) {
    var command = this.commands[i];
    if (command.type === "M") {
      pathData += "M" + packValues(command.x, command.y);
    } else {
      if (command.type === "L") {
        pathData += "L" + packValues(command.x, command.y);
      } else {
        if (command.type === "C") {
          pathData += "C" + packValues(command.x1, command.y1, command.x2, command.y2, command.x, command.y);
        } else {
          if (command.type === "Q") {
            pathData += "Q" + packValues(command.x1, command.y1, command.x, command.y);
          } else {
            if (command.type === "Z") {
              pathData += "Z";
            }
          }
        }
      }
    }
  }
  return pathData;
};
Path.prototype.toSVG = function (decimalPlaces) {
  var svg = '<path d="';
  svg += this.toPathData(decimalPlaces);
  svg += '"';
  if (this.fill && this.fill !== "black") {
    if (this.fill === null) {
      svg += ' fill="none"';
    } else {
      svg += ' fill="' + this.fill + '"';
    }
  }
  if (this.stroke) {
    svg += ' stroke="' + this.stroke + '" stroke-width="' + this.strokeWidth + '"';
  }
  svg += "/>";
  return svg;
};
Path.prototype.toDOMElement = function (decimalPlaces) {
  var pathData = this.toPathData(decimalPlaces);
  var elementNS = document.createElementNS("http://www.w3.org/2000/svg", "path");
  elementNS.setAttribute("d", pathData);
  return elementNS;
};
function fail(message) {
  throw new Error(message);
}
__name(fail, "fail");
function argument(condition, message) {
  if (!condition) {
    fail(message);
  }
}
__name(argument, "argument");
