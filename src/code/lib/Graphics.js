var Graphics;
var initGraphics = __esm(() => {
  "use strict";

  initDeprecation();
  initViewContainer();
  initGraphicsContext();
  initGraphicsExtensions();
  Graphics = class Graphics extends ViewContainer {
    static {
      __name(this, "Graphics");
    }
    constructor(options) {
      if (options instanceof GraphicsContextExport) {
        options = { context: options };
      }
      let { context, roundPixels, ...viewOptions } = options || {};
      super({ label: "Graphics", ...viewOptions });
      this.renderPipeId = "graphics";
      if (context) {
        this.context = context;
      } else {
        this.context = this._ownedContext = new GraphicsContextExport();
        this.context.autoGarbageCollect = this.autoGarbageCollect;
      }
      this.didViewUpdate = true;
      this.allowChildren = false;
      this.roundPixels = roundPixels ?? false;
    }
    set context(context) {
      if (context !== this._context) {
        if (this._context) {
          this._context.off("update", this.onViewUpdate, this);
          this._context.off("unload", this.unload, this);
        }
        this._context = context;
        this._context.on("update", this.onViewUpdate, this);
        this._context.on("unload", this.unload, this);
        this.onViewUpdate();
      }
    }
    get context() {
      return this._context;
    }
    get bounds() {
      return this._context.bounds;
    }
    updateBounds() {}
    containsPoint(point) {
      return this._context.containsPoint(point);
    }
    destroy(options) {
      let contextOption = typeof options == "object" ? options?.context : void 0;
      if (options === true || contextOption === true) {
        this._context.destroy(options);
      } else {
        if (contextOption !== false) {
          this._ownedContext?.destroy(options);
        }
      }
      this._context?.off("update", this.onViewUpdate, this);
      this._context?.off("unload", this.unload, this);
      this._ownedContext = null;
      this._context = null;
      super.destroy(options);
    }
    _onTouch(gcLastUsed) {
      this._gcLastUsed = gcLastUsed;
      this._context._gcLastUsed = gcLastUsed;
    }
    _callContextMethod(method, args) {
      this.context[method](...args);
      return this;
    }
    setFillStyle(...args) {
      return this._callContextMethod("setFillStyle", args);
    }
    setStrokeStyle(...args) {
      return this._callContextMethod("setStrokeStyle", args);
    }
    fill(...args) {
      return this._callContextMethod("fill", args);
    }
    stroke(...args) {
      return this._callContextMethod("stroke", args);
    }
    texture(...args) {
      return this._callContextMethod("texture", args);
    }
    beginPath() {
      return this._callContextMethod("beginPath", []);
    }
    cut() {
      return this._callContextMethod("cut", []);
    }
    arc(...args) {
      return this._callContextMethod("arc", args);
    }
    arcTo(...args) {
      return this._callContextMethod("arcTo", args);
    }
    arcToSvg(...args) {
      return this._callContextMethod("arcToSvg", args);
    }
    bezierCurveTo(...args) {
      return this._callContextMethod("bezierCurveTo", args);
    }
    closePath() {
      return this._callContextMethod("closePath", []);
    }
    ellipse(...args) {
      return this._callContextMethod("ellipse", args);
    }
    circle(...args) {
      return this._callContextMethod("circle", args);
    }
    path(...args) {
      return this._callContextMethod("path", args);
    }
    lineTo(...args) {
      return this._callContextMethod("lineTo", args);
    }
    moveTo(...args) {
      return this._callContextMethod("moveTo", args);
    }
    quadraticCurveTo(...args) {
      return this._callContextMethod("quadraticCurveTo", args);
    }
    rect(...args) {
      return this._callContextMethod("rect", args);
    }
    roundRect(...args) {
      return this._callContextMethod("roundRect", args);
    }
    poly(...args) {
      return this._callContextMethod("poly", args);
    }
    regularPoly(...args) {
      return this._callContextMethod("regularPoly", args);
    }
    roundPoly(...args) {
      return this._callContextMethod("roundPoly", args);
    }
    roundShape(...args) {
      return this._callContextMethod("roundShape", args);
    }
    filletRect(...args) {
      return this._callContextMethod("filletRect", args);
    }
    chamferRect(...args) {
      return this._callContextMethod("chamferRect", args);
    }
    star(...args) {
      return this._callContextMethod("star", args);
    }
    svg(...args) {
      return this._callContextMethod("svg", args);
    }
    restore(...args) {
      return this._callContextMethod("restore", args);
    }
    save() {
      return this._callContextMethod("save", []);
    }
    getTransform() {
      return this.context.getTransform();
    }
    resetTransform() {
      return this._callContextMethod("resetTransform", []);
    }
    rotateTransform(...args) {
      return this._callContextMethod("rotate", args);
    }
    scaleTransform(...args) {
      return this._callContextMethod("scale", args);
    }
    setTransform(...args) {
      return this._callContextMethod("setTransform", args);
    }
    transform(...args) {
      return this._callContextMethod("transform", args);
    }
    translateTransform(...args) {
      return this._callContextMethod("translate", args);
    }
    clear() {
      return this._callContextMethod("clear", []);
    }
    get fillStyle() {
      return this._context.fillStyle;
    }
    set fillStyle(style) {
      this._context.fillStyle = style;
    }
    get strokeStyle() {
      return this._context.strokeStyle;
    }
    set strokeStyle(style) {
      this._context.strokeStyle = style;
    }
    clone(deep = false) {
      return deep ? new Graphics(this._context.clone()) : ((this._ownedContext = null), new Graphics(this._context));
    }
    lineStyle(width, color, alpha) {
      deprecation(
        v8_0_0,
        "Graphics#lineStyle is no longer needed. Use Graphics#setStrokeStyle to set the stroke style.",
      );
      let strokeStyle = {};
      if (width) {
        strokeStyle.width = width;
      }
      if (color) {
        strokeStyle.color = color;
      }
      if (alpha) {
        strokeStyle.alpha = alpha;
      }
      this.context.strokeStyle = strokeStyle;
      return this;
    }
    beginFill(color, alpha) {
      deprecation(
        v8_0_0,
        "Graphics#beginFill is no longer needed. Use Graphics#fill to fill the shape with the desired style.",
      );
      let fillStyle = {};
      if (color !== void 0) {
        fillStyle.color = color;
      }
      if (alpha !== void 0) {
        fillStyle.alpha = alpha;
      }
      this.context.fillStyle = fillStyle;
      return this;
    }
    endFill() {
      deprecation(
        v8_0_0,
        "Graphics#endFill is no longer needed. Use Graphics#fill to fill the shape with the desired style.",
      );
      this.context.fill();
      let strokeStyle = this.context.strokeStyle;
      if (
        strokeStyle.width !== GraphicsContextExport.defaultStrokeStyle.width ||
        strokeStyle.color !== GraphicsContextExport.defaultStrokeStyle.color ||
        strokeStyle.alpha !== GraphicsContextExport.defaultStrokeStyle.alpha
      ) {
        this.context.stroke();
      }
      return this;
    }
    drawCircle(...args) {
      deprecation(v8_0_0, "Graphics#drawCircle has been renamed to Graphics#circle");
      return this._callContextMethod("circle", args);
    }
    drawEllipse(...args) {
      deprecation(v8_0_0, "Graphics#drawEllipse has been renamed to Graphics#ellipse");
      return this._callContextMethod("ellipse", args);
    }
    drawPolygon(...args) {
      deprecation(v8_0_0, "Graphics#drawPolygon has been renamed to Graphics#poly");
      return this._callContextMethod("poly", args);
    }
    drawRect(...args) {
      deprecation(v8_0_0, "Graphics#drawRect has been renamed to Graphics#rect");
      return this._callContextMethod("rect", args);
    }
    drawRoundedRect(...args) {
      deprecation(v8_0_0, "Graphics#drawRoundedRect has been renamed to Graphics#roundRect");
      return this._callContextMethod("roundRect", args);
    }
    drawStar(...args) {
      deprecation(v8_0_0, "Graphics#drawStar has been renamed to Graphics#star");
      return this._callContextMethod("star", args);
    }
  };
});
