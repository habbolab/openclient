function adjustTransform(existingTransform, matrix) {
  return existingTransform ? existingTransform.prepend(matrix) : matrix.clone();
}
var GraphicsPath;
var initGraphicsPath = __esm(() => {
  "use strict";

  initPoint();
  initUid();
  initWarn();
  initParseSVGPath();
  initShapePath();
  GraphicsPath = class GraphicsPath {
    static {
      __name(this, "GraphicsPath");
    }
    constructor(source, checkForHoles = false) {
      this.instructions = [];
      this.uid = uid("graphicsPath");
      this._dirty = true;
      this.checkForHoles = checkForHoles;
      if (typeof source == "string") {
        parseSVGPath(source, this);
      } else {
        this.instructions = source?.slice() ?? [];
      }
    }
    get shapePath() {
      if (!this._shapePath) {
        this._shapePath = new ShapePath(this);
      }
      if (this._dirty) {
        this._dirty = false;
        this._shapePath.buildPath();
      }
      return this._shapePath;
    }
    addPath(path, transform) {
      path = path.clone();
      this.instructions.push({ action: "addPath", data: [path, transform] });
      this._dirty = true;
      return this;
    }
    arc(...args) {
      this.instructions.push({ action: "arc", data: args });
      this._dirty = true;
      return this;
    }
    arcTo(...args) {
      this.instructions.push({ action: "arcTo", data: args });
      this._dirty = true;
      return this;
    }
    arcToSvg(...args) {
      this.instructions.push({ action: "arcToSvg", data: args });
      this._dirty = true;
      return this;
    }
    bezierCurveTo(...args) {
      this.instructions.push({ action: "bezierCurveTo", data: args });
      this._dirty = true;
      return this;
    }
    bezierCurveToShort(cp2x, cp2y, x, y, smoothness) {
      let lastInstruction = this.instructions[this.instructions.length - 1];
      let lastPoint = this.getLastPoint(Point.shared);
      let cp1x = 0;
      let cp1y = 0;
      if (!lastInstruction || lastInstruction.action !== "bezierCurveTo") {
        cp1x = lastPoint.x;
        cp1y = lastPoint.y;
      } else {
        cp1x = lastInstruction.data[2];
        cp1y = lastInstruction.data[3];
        let lastX = lastPoint.x;
        let lastY = lastPoint.y;
        cp1x = lastX + (lastX - cp1x);
        cp1y = lastY + (lastY - cp1y);
      }
      this.instructions.push({ action: "bezierCurveTo", data: [cp1x, cp1y, cp2x, cp2y, x, y, smoothness] });
      this._dirty = true;
      return this;
    }
    closePath() {
      this.instructions.push({ action: "closePath", data: [] });
      this._dirty = true;
      return this;
    }
    ellipse(...args) {
      this.instructions.push({ action: "ellipse", data: args });
      this._dirty = true;
      return this;
    }
    lineTo(...args) {
      this.instructions.push({ action: "lineTo", data: args });
      this._dirty = true;
      return this;
    }
    moveTo(...args) {
      this.instructions.push({ action: "moveTo", data: args });
      return this;
    }
    quadraticCurveTo(...args) {
      this.instructions.push({ action: "quadraticCurveTo", data: args });
      this._dirty = true;
      return this;
    }
    quadraticCurveToShort(x, y, smoothness) {
      let lastInstruction = this.instructions[this.instructions.length - 1];
      let lastPoint = this.getLastPoint(Point.shared);
      let cpx = 0;
      let cpy = 0;
      if (!lastInstruction || lastInstruction.action !== "quadraticCurveTo") {
        cpx = lastPoint.x;
        cpy = lastPoint.y;
      } else {
        cpx = lastInstruction.data[0];
        cpy = lastInstruction.data[1];
        let lastX = lastPoint.x;
        let lastY = lastPoint.y;
        cpx = lastX + (lastX - cpx);
        cpy = lastY + (lastY - cpy);
      }
      this.instructions.push({ action: "quadraticCurveTo", data: [cpx, cpy, x, y, smoothness] });
      this._dirty = true;
      return this;
    }
    rect(x, y, width, height, transform) {
      this.instructions.push({ action: "rect", data: [x, y, width, height, transform] });
      this._dirty = true;
      return this;
    }
    circle(x, y, radius, transform) {
      this.instructions.push({ action: "circle", data: [x, y, radius, transform] });
      this._dirty = true;
      return this;
    }
    roundRect(...args) {
      this.instructions.push({ action: "roundRect", data: args });
      this._dirty = true;
      return this;
    }
    poly(...args) {
      this.instructions.push({ action: "poly", data: args });
      this._dirty = true;
      return this;
    }
    regularPoly(...args) {
      this.instructions.push({ action: "regularPoly", data: args });
      this._dirty = true;
      return this;
    }
    roundPoly(...args) {
      this.instructions.push({ action: "roundPoly", data: args });
      this._dirty = true;
      return this;
    }
    roundShape(...args) {
      this.instructions.push({ action: "roundShape", data: args });
      this._dirty = true;
      return this;
    }
    filletRect(...args) {
      this.instructions.push({ action: "filletRect", data: args });
      this._dirty = true;
      return this;
    }
    chamferRect(...args) {
      this.instructions.push({ action: "chamferRect", data: args });
      this._dirty = true;
      return this;
    }
    star(x, y, points, outerRadius, innerRadius, rotation, transform) {
      if (!innerRadius) {
        innerRadius = outerRadius / 2;
      }
      let startAngle = (-1 * Math.PI) / 2 + rotation;
      let vertexCount = points * 2;
      let angleStep = (Math.PI * 2) / vertexCount;
      let vertices = [];
      for (let i = 0; i < vertexCount; i++) {
        let vertexRadius = i % 2 ? innerRadius : outerRadius;
        let angle = i * angleStep + startAngle;
        vertices.push(x + vertexRadius * Math.cos(angle), y + vertexRadius * Math.sin(angle));
      }
      this.poly(vertices, true, transform);
      return this;
    }
    clone(deep = false) {
      let graphicsPath = new GraphicsPath();
      graphicsPath.checkForHoles = this.checkForHoles;
      if (!deep) graphicsPath.instructions = this.instructions.slice();
      else
        for (let i = 0; i < this.instructions.length; i++) {
          let instruction = this.instructions[i];
          graphicsPath.instructions.push({ action: instruction.action, data: instruction.data.slice() });
        }
      return graphicsPath;
    }
    clear() {
      this.instructions.length = 0;
      this._dirty = true;
      return this;
    }
    transform(matrix) {
      if (matrix.isIdentity()) return this;
      let matrixA = matrix.a;
      let matrixB = matrix.b;
      let matrixC = matrix.c;
      let matrixD = matrix.d;
      let offsetX = matrix.tx;
      let offsetY = matrix.ty;
      let x = 0;
      let y = 0;
      let cp1x = 0;
      let cp1y = 0;
      let cp2x = 0;
      let cp2y = 0;
      let radiusX = 0;
      let radiusY = 0;
      for (let i = 0; i < this.instructions.length; i++) {
        let instruction = this.instructions[i];
        let data = instruction.data;
        switch (instruction.action) {
          case "moveTo":
          case "lineTo":
            x = data[0];
            y = data[1];
            data[0] = matrixA * x + matrixC * y + offsetX;
            data[1] = matrixB * x + matrixD * y + offsetY;
            break;
          case "bezierCurveTo":
            cp1x = data[0];
            cp1y = data[1];
            cp2x = data[2];
            cp2y = data[3];
            x = data[4];
            y = data[5];
            data[0] = matrixA * cp1x + matrixC * cp1y + offsetX;
            data[1] = matrixB * cp1x + matrixD * cp1y + offsetY;
            data[2] = matrixA * cp2x + matrixC * cp2y + offsetX;
            data[3] = matrixB * cp2x + matrixD * cp2y + offsetY;
            data[4] = matrixA * x + matrixC * y + offsetX;
            data[5] = matrixB * x + matrixD * y + offsetY;
            break;
          case "quadraticCurveTo":
            cp1x = data[0];
            cp1y = data[1];
            x = data[2];
            y = data[3];
            data[0] = matrixA * cp1x + matrixC * cp1y + offsetX;
            data[1] = matrixB * cp1x + matrixD * cp1y + offsetY;
            data[2] = matrixA * x + matrixC * y + offsetX;
            data[3] = matrixB * x + matrixD * y + offsetY;
            break;
          case "arcToSvg":
            x = data[5];
            y = data[6];
            radiusX = data[0];
            radiusY = data[1];
            data[0] = matrixA * radiusX + matrixC * radiusY;
            data[1] = matrixB * radiusX + matrixD * radiusY;
            data[5] = matrixA * x + matrixC * y + offsetX;
            data[6] = matrixB * x + matrixD * y + offsetY;
            break;
          case "circle":
            data[4] = adjustTransform(data[3], matrix);
            break;
          case "rect":
            data[4] = adjustTransform(data[4], matrix);
            break;
          case "ellipse":
            data[8] = adjustTransform(data[8], matrix);
            break;
          case "roundRect":
            data[5] = adjustTransform(data[5], matrix);
            break;
          case "addPath":
            data[0].transform(matrix);
            break;
          case "poly":
            data[2] = adjustTransform(data[2], matrix);
            break;
          case "regularPoly":
          case "chamferRect":
            data[5] = adjustTransform(data[5], matrix);
            break;
          case "closePath":
            break;
          default:
            warn("unknown transform action", instruction.action);
            break;
        }
      }
      this._dirty = true;
      return this;
    }
    get bounds() {
      return this.shapePath.bounds;
    }
    getLastPoint(point) {
      let index = this.instructions.length - 1;
      let instruction = this.instructions[index];
      if (!instruction) {
        point.x = 0;
        point.y = 0;
        return point;
      }
      for (; instruction.action === "closePath";) {
        index--;
        if (index < 0) {
          point.x = 0;
          point.y = 0;
          return point;
        }
        instruction = this.instructions[index];
      }
      switch (instruction.action) {
        case "moveTo":
        case "lineTo":
          point.x = instruction.data[0];
          point.y = instruction.data[1];
          break;
        case "quadraticCurveTo":
          point.x = instruction.data[2];
          point.y = instruction.data[3];
          break;
        case "bezierCurveTo":
          point.x = instruction.data[4];
          point.y = instruction.data[5];
          break;
        case "arc":
        case "arcToSvg":
          point.x = instruction.data[5];
          point.y = instruction.data[6];
          break;
        case "addPath":
          instruction.data[0].getLastPoint(point);
          break;
      }
      return point;
    }
  };
  __name(adjustTransform, "adjustTransform");
});
