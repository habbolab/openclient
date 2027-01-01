var graphicsContextHitTestPoint;
var graphicsContextTempMatrix;
var GraphicsContext;
var GraphicsContextExport;
var initGraphicsContext = __esm(() => {
  "use strict";

  initEventEmitter();
  initColor();
  initMatrix();
  initPoint();
  initTexture();
  initUid();
  initDeprecation();
  initBounds();
  initGraphicsPath();
  initSVGParser();
  initToFillStyle();
  initGetMaxMiterRatio();
  graphicsContextHitTestPoint = new Point();
  graphicsContextTempMatrix = new Matrix();
  GraphicsContext = class GraphicsContext extends EventEmitter {
    static {
      __name(this, "_GraphicsContext");
    }
    constructor() {
      super(...arguments);
      this._gpuData = Object.create(null);
      this.autoGarbageCollect = true;
      this._gcLastUsed = -1;
      this.uid = uid("graphicsContext");
      this.dirty = true;
      this.batchMode = "auto";
      this.instructions = [];
      this.destroyed = false;
      this._activePath = new GraphicsPath();
      this._transform = new Matrix();
      this._fillStyle = { ...GraphicsContext.defaultFillStyle };
      this._strokeStyle = { ...GraphicsContext.defaultStrokeStyle };
      this._stateStack = [];
      this._tick = 0;
      this._bounds = new Bounds();
      this._boundsDirty = true;
    }
    clone() {
      let graphicsContext = new GraphicsContext();
      graphicsContext.batchMode = this.batchMode;
      graphicsContext.customShader = this.customShader;
      graphicsContext.instructions = this.instructions.slice();
      graphicsContext._activePath = this._activePath.clone();
      graphicsContext._transform = this._transform.clone();
      graphicsContext._fillStyle = { ...this._fillStyle };
      graphicsContext._strokeStyle = { ...this._strokeStyle };
      graphicsContext._stateStack = this._stateStack.slice();
      graphicsContext._bounds = this._bounds.clone();
      graphicsContext._boundsDirty = true;
      return graphicsContext;
    }
    get fillStyle() {
      return this._fillStyle;
    }
    set fillStyle(style) {
      this._fillStyle = toFillStyle(style, GraphicsContext.defaultFillStyle);
    }
    get strokeStyle() {
      return this._strokeStyle;
    }
    set strokeStyle(style) {
      this._strokeStyle = toStrokeStyle(style, GraphicsContext.defaultStrokeStyle);
    }
    setFillStyle(style) {
      this._fillStyle = toFillStyle(style, GraphicsContext.defaultFillStyle);
      return this;
    }
    setStrokeStyle(style) {
      this._strokeStyle = toFillStyle(style, GraphicsContext.defaultStrokeStyle);
      return this;
    }
    texture(texture, tint, dx, dy, dw, dh) {
      this.instructions.push({
        action: "texture",
        data: {
          image: texture,
          dx: dx || 0,
          dy: dy || 0,
          dw: dw || texture.frame.width,
          dh: dh || texture.frame.height,
          transform: this._transform.clone(),
          alpha: this._fillStyle.alpha,
          style: tint || tint === 0 ? ColorClass.shared.setValue(tint).toNumber() : 16777215,
        },
      });
      this.onUpdate();
      return this;
    }
    beginPath() {
      this._activePath = new GraphicsPath();
      return this;
    }
    fill(style, alpha) {
      let path;
      let lastInstruction = this.instructions[this.instructions.length - 1];
      if (this._tick === 0 && lastInstruction?.action === "stroke") {
        path = lastInstruction.data.path;
      } else {
        path = this._activePath.clone();
      }
      return path
        ? (style != null &&
            (alpha !== void 0 &&
              typeof style == "number" &&
              (deprecation(
                v8_0_0,
                "GraphicsContext.fill(color, alpha) is deprecated, use GraphicsContext.fill({ color, alpha }) instead",
              ),
              (style = { color: style, alpha })),
            (this._fillStyle = toFillStyle(style, GraphicsContext.defaultFillStyle))),
          this.instructions.push({ action: "fill", data: { style: this.fillStyle, path } }),
          this.onUpdate(),
          this._initNextPathLocation(),
          (this._tick = 0),
          this)
        : this;
    }
    _initNextPathLocation() {
      let { x: lastPointX, y: lastPointY } = this._activePath.getLastPoint(Point.shared);
      this._activePath.clear();
      this._activePath.moveTo(lastPointX, lastPointY);
    }
    stroke(style) {
      let path;
      let lastInstruction = this.instructions[this.instructions.length - 1];
      if (this._tick === 0 && lastInstruction?.action === "fill") {
        path = lastInstruction.data.path;
      } else {
        path = this._activePath.clone();
      }
      return path
        ? (style != null && (this._strokeStyle = toStrokeStyle(style, GraphicsContext.defaultStrokeStyle)),
          this.instructions.push({ action: "stroke", data: { style: this.strokeStyle, path } }),
          this.onUpdate(),
          this._initNextPathLocation(),
          (this._tick = 0),
          this)
        : this;
    }
    cut() {
      for (let i = 0; i < 2; i++) {
        let instruction = this.instructions[this.instructions.length - 1 - i];
        let pathCopy = this._activePath.clone();
        if (instruction && (instruction.action === "stroke" || instruction.action === "fill"))
          if (instruction.data.hole) instruction.data.hole.addPath(pathCopy);
          else {
            instruction.data.hole = pathCopy;
            break;
          }
      }
      this._initNextPathLocation();
      return this;
    }
    arc(x, y, radius, startAngle, endAngle, counterclockwise) {
      this._tick++;
      let transform = this._transform;
      this._activePath.arc(
        transform.a * x + transform.c * y + transform.tx,
        transform.b * x + transform.d * y + transform.ty,
        radius,
        startAngle,
        endAngle,
        counterclockwise,
      );
      return this;
    }
    arcTo(x1, y1, x2, y2, radius) {
      this._tick++;
      let transform = this._transform;
      this._activePath.arcTo(
        transform.a * x1 + transform.c * y1 + transform.tx,
        transform.b * x1 + transform.d * y1 + transform.ty,
        transform.a * x2 + transform.c * y2 + transform.tx,
        transform.b * x2 + transform.d * y2 + transform.ty,
        radius,
      );
      return this;
    }
    arcToSvg(rx, ry, xAxisRotation, largeArcFlag, sweepFlag, x, y) {
      this._tick++;
      let transform = this._transform;
      this._activePath.arcToSvg(
        rx,
        ry,
        xAxisRotation,
        largeArcFlag,
        sweepFlag,
        transform.a * x + transform.c * y + transform.tx,
        transform.b * x + transform.d * y + transform.ty,
      );
      return this;
    }
    bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y, smoothness) {
      this._tick++;
      let transform = this._transform;
      this._activePath.bezierCurveTo(
        transform.a * cp1x + transform.c * cp1y + transform.tx,
        transform.b * cp1x + transform.d * cp1y + transform.ty,
        transform.a * cp2x + transform.c * cp2y + transform.tx,
        transform.b * cp2x + transform.d * cp2y + transform.ty,
        transform.a * x + transform.c * y + transform.tx,
        transform.b * x + transform.d * y + transform.ty,
        smoothness,
      );
      return this;
    }
    closePath() {
      this._tick++;
      this._activePath?.closePath();
      return this;
    }
    ellipse(x, y, radiusX, radiusY) {
      this._tick++;
      this._activePath.ellipse(x, y, radiusX, radiusY, this._transform.clone());
      return this;
    }
    circle(x, y, radius) {
      this._tick++;
      this._activePath.circle(x, y, radius, this._transform.clone());
      return this;
    }
    path(path) {
      this._tick++;
      this._activePath.addPath(path, this._transform.clone());
      return this;
    }
    lineTo(x, y) {
      this._tick++;
      let transform = this._transform;
      this._activePath.lineTo(
        transform.a * x + transform.c * y + transform.tx,
        transform.b * x + transform.d * y + transform.ty,
      );
      return this;
    }
    moveTo(x, y) {
      this._tick++;
      let transform = this._transform;
      let instructions = this._activePath.instructions;
      let transformedX = transform.a * x + transform.c * y + transform.tx;
      let transformedY = transform.b * x + transform.d * y + transform.ty;
      return instructions.length === 1 && instructions[0].action === "moveTo"
        ? ((instructions[0].data[0] = transformedX), (instructions[0].data[1] = transformedY), this)
        : (this._activePath.moveTo(transformedX, transformedY), this);
    }
    quadraticCurveTo(cpx, cpy, x, y, smoothing) {
      this._tick++;
      let transform = this._transform;
      this._activePath.quadraticCurveTo(
        transform.a * cpx + transform.c * cpy + transform.tx,
        transform.b * cpx + transform.d * cpy + transform.ty,
        transform.a * x + transform.c * y + transform.tx,
        transform.b * x + transform.d * y + transform.ty,
        smoothing,
      );
      return this;
    }
    rect(x, y, width, height) {
      this._tick++;
      this._activePath.rect(x, y, width, height, this._transform.clone());
      return this;
    }
    roundRect(x, y, width, height, radius) {
      this._tick++;
      this._activePath.roundRect(x, y, width, height, radius, this._transform.clone());
      return this;
    }
    poly(points, close) {
      this._tick++;
      this._activePath.poly(points, close, this._transform.clone());
      return this;
    }
    regularPoly(x, y, radius, sides, rotation = 0, transform) {
      this._tick++;
      this._activePath.regularPoly(x, y, radius, sides, rotation, transform);
      return this;
    }
    roundPoly(x, y, radius, sides, corner, rotation) {
      this._tick++;
      this._activePath.roundPoly(x, y, radius, sides, corner, rotation);
      return this;
    }
    roundShape(points, radius, useQuadratic, smoothness) {
      this._tick++;
      this._activePath.roundShape(points, radius, useQuadratic, smoothness);
      return this;
    }
    filletRect(x, y, width, height, fillet) {
      this._tick++;
      this._activePath.filletRect(x, y, width, height, fillet);
      return this;
    }
    chamferRect(x, y, width, height, chamfer, transform) {
      this._tick++;
      this._activePath.chamferRect(x, y, width, height, chamfer, transform);
      return this;
    }
    star(x, y, points, radius, innerRadius = 0, rotation = 0) {
      this._tick++;
      this._activePath.star(x, y, points, radius, innerRadius, rotation, this._transform.clone());
      return this;
    }
    svg(svg) {
      this._tick++;
      SVGParser(svg, this);
      return this;
    }
    restore() {
      let state = this._stateStack.pop();
      if (state) {
        this._transform = state.transform;
        this._fillStyle = state.fillStyle;
        this._strokeStyle = state.strokeStyle;
      }
      return this;
    }
    save() {
      this._stateStack.push({
        transform: this._transform.clone(),
        fillStyle: { ...this._fillStyle },
        strokeStyle: { ...this._strokeStyle },
      });
      return this;
    }
    getTransform() {
      return this._transform;
    }
    resetTransform() {
      this._transform.identity();
      return this;
    }
    rotate(angle) {
      this._transform.rotate(angle);
      return this;
    }
    scale(x, y = x) {
      this._transform.scale(x, y);
      return this;
    }
    setTransform(matrixOrA, b, c, d, tx, ty) {
      return matrixOrA instanceof Matrix
        ? (this._transform.set(matrixOrA.a, matrixOrA.b, matrixOrA.c, matrixOrA.d, matrixOrA.tx, matrixOrA.ty), this)
        : (this._transform.set(matrixOrA, b, c, d, tx, ty), this);
    }
    transform(matrixOrA, b, c, d, tx, ty) {
      return matrixOrA instanceof Matrix
        ? (this._transform.append(matrixOrA), this)
        : (graphicsContextTempMatrix.set(matrixOrA, b, c, d, tx, ty),
          this._transform.append(graphicsContextTempMatrix),
          this);
    }
    translate(x, y = x) {
      this._transform.translate(x, y);
      return this;
    }
    clear() {
      this._activePath.clear();
      this.instructions.length = 0;
      this.resetTransform();
      this.onUpdate();
      return this;
    }
    onUpdate() {
      this._boundsDirty = true;
      this.dirty = true;
      this.emit("update", this, 16);
    }
    get bounds() {
      if (!this._boundsDirty) return this._bounds;
      this._boundsDirty = false;
      let bounds = this._bounds;
      bounds.clear();
      for (let i = 0; i < this.instructions.length; i++) {
        let instruction = this.instructions[i];
        let action = instruction.action;
        if (action === "fill") {
          let data = instruction.data;
          bounds.addBounds(data.path.bounds);
        } else if (action === "texture") {
          let data = instruction.data;
          bounds.addFrame(data.dx, data.dy, data.dx + data.dw, data.dy + data.dh, data.transform);
        }
        if (action === "stroke") {
          let data = instruction.data;
          let alignment = data.style.alignment;
          let padding = data.style.width * (1 - alignment);
          if (data.style.join === "miter") {
            padding *= getMaxMiterRatio(data.path, data.style.miterLimit);
          }
          let pathBounds = data.path.bounds;
          bounds.addFrame(
            pathBounds.minX - padding,
            pathBounds.minY - padding,
            pathBounds.maxX + padding,
            pathBounds.maxY + padding,
          );
        }
      }
      if (!bounds.isValid) {
        bounds.set(0, 0, 0, 0);
      }
      return bounds;
    }
    containsPoint(point) {
      if (!this.bounds.containsPoint(point.x, point.y)) return false;
      let instructions = this.instructions;
      let hit = false;
      for (let i = 0; i < instructions.length; i++) {
        let instruction = instructions[i];
        let data = instruction.data;
        let path = data.path;
        if (!instruction.action || !path) continue;
        let style = data.style;
        let shapePrimitives = path.shapePath.shapePrimitives;
        for (let j = 0; j < shapePrimitives.length; j++) {
          let shape = shapePrimitives[j].shape;
          if (!style || !shape) continue;
          let transform = shapePrimitives[j].transform;
          let localPoint = transform ? transform.applyInverse(point, graphicsContextHitTestPoint) : point;
          if (instruction.action === "fill") hit = shape.contains(localPoint.x, localPoint.y);
          else {
            let strokeStyle = style;
            hit = shape.strokeContains(localPoint.x, localPoint.y, strokeStyle.width, strokeStyle.alignment);
          }
          let hole = data.hole;
          if (hole) {
            let shapePrimitives = hole.shapePath?.shapePrimitives;
            if (shapePrimitives)
              for (let k = 0; k < shapePrimitives.length; k++)
                if (shapePrimitives[k].shape.contains(localPoint.x, localPoint.y)) {
                  hit = false;
                }
          }
          if (hit) return true;
        }
      }
      return hit;
    }
    unload() {
      this.emit("unload", this);
      for (let gpuKey in this._gpuData) this._gpuData[gpuKey]?.destroy();
      this._gpuData = Object.create(null);
    }
    destroy(options = false) {
      if (this.destroyed) return;
      this.destroyed = true;
      this._stateStack.length = 0;
      this._transform = null;
      this.unload();
      this.emit("destroy", this);
      this.removeAllListeners();
      if (typeof options == "boolean" ? options : options?.texture) {
        let destroyTextureSource = typeof options == "boolean" ? options : options?.textureSource;
        if (this._fillStyle.texture) {
          if (this._fillStyle.fill && "uid" in this._fillStyle.fill) {
            this._fillStyle.fill.destroy();
          } else {
            this._fillStyle.texture.destroy(destroyTextureSource);
          }
        }
        if (this._strokeStyle.texture) {
          if (this._strokeStyle.fill && "uid" in this._strokeStyle.fill) {
            this._strokeStyle.fill.destroy();
          } else {
            this._strokeStyle.texture.destroy(destroyTextureSource);
          }
        }
      }
      this._fillStyle = null;
      this._strokeStyle = null;
      this.instructions = null;
      this._activePath = null;
      this._bounds = null;
      this._stateStack = null;
      this.customShader = null;
      this._transform = null;
    }
  };
  GraphicsContext.defaultFillStyle = {
    color: 16777215,
    alpha: 1,
    texture: Texture.WHITE,
    matrix: null,
    fill: null,
    textureSpace: "local",
  };
  GraphicsContext.defaultStrokeStyle = {
    width: 1,
    color: 16777215,
    alpha: 1,
    alignment: 0.5,
    miterLimit: 10,
    cap: "butt",
    join: "miter",
    texture: Texture.WHITE,
    matrix: null,
    fill: null,
    textureSpace: "local",
    pixelLine: false,
  };
  GraphicsContextExport = GraphicsContext;
});
