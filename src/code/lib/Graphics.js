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
    constructor(e) {
      if (e instanceof GraphicsContextExport) {
        e = { context: e };
      }
      let { context: t, roundPixels: r, ...a } = e || {};
      super({ label: "Graphics", ...a });
      this.renderPipeId = "graphics";
      if (t) {
        this.context = t;
      } else {
        this.context = this._ownedContext = new GraphicsContextExport();
        this.context.autoGarbageCollect = this.autoGarbageCollect;
      }
      this.didViewUpdate = true;
      this.allowChildren = false;
      this.roundPixels = r ?? false;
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
    containsPoint(e) {
      return this._context.containsPoint(e);
    }
    destroy(e) {
      if (this._ownedContext && !e) {
        this._ownedContext.destroy(e);
      } else {
        if (e === true || e?.context === true) {
          this._context.destroy(e);
        }
      }
      this._context?.off("update", this.onViewUpdate, this);
      this._context?.off("unload", this.unload, this);
      this._ownedContext = null;
      this._context = null;
      super.destroy(e);
    }
    _onTouch(gcLastUsed) {
      this._gcLastUsed = gcLastUsed;
      this._context._gcLastUsed = gcLastUsed;
    }
    _callContextMethod(e, t) {
      this.context[e](...t);
      return this;
    }
    setFillStyle(...e) {
      return this._callContextMethod("setFillStyle", e);
    }
    setStrokeStyle(...e) {
      return this._callContextMethod("setStrokeStyle", e);
    }
    fill(...e) {
      return this._callContextMethod("fill", e);
    }
    stroke(...e) {
      return this._callContextMethod("stroke", e);
    }
    texture(...e) {
      return this._callContextMethod("texture", e);
    }
    beginPath() {
      return this._callContextMethod("beginPath", []);
    }
    cut() {
      return this._callContextMethod("cut", []);
    }
    arc(...e) {
      return this._callContextMethod("arc", e);
    }
    arcTo(...e) {
      return this._callContextMethod("arcTo", e);
    }
    arcToSvg(...e) {
      return this._callContextMethod("arcToSvg", e);
    }
    bezierCurveTo(...e) {
      return this._callContextMethod("bezierCurveTo", e);
    }
    closePath() {
      return this._callContextMethod("closePath", []);
    }
    ellipse(...e) {
      return this._callContextMethod("ellipse", e);
    }
    circle(...e) {
      return this._callContextMethod("circle", e);
    }
    path(...e) {
      return this._callContextMethod("path", e);
    }
    lineTo(...e) {
      return this._callContextMethod("lineTo", e);
    }
    moveTo(...e) {
      return this._callContextMethod("moveTo", e);
    }
    quadraticCurveTo(...e) {
      return this._callContextMethod("quadraticCurveTo", e);
    }
    rect(...e) {
      return this._callContextMethod("rect", e);
    }
    roundRect(...e) {
      return this._callContextMethod("roundRect", e);
    }
    poly(...e) {
      return this._callContextMethod("poly", e);
    }
    regularPoly(...e) {
      return this._callContextMethod("regularPoly", e);
    }
    roundPoly(...e) {
      return this._callContextMethod("roundPoly", e);
    }
    roundShape(...e) {
      return this._callContextMethod("roundShape", e);
    }
    filletRect(...e) {
      return this._callContextMethod("filletRect", e);
    }
    chamferRect(...e) {
      return this._callContextMethod("chamferRect", e);
    }
    star(...e) {
      return this._callContextMethod("star", e);
    }
    svg(...e) {
      return this._callContextMethod("svg", e);
    }
    restore(...e) {
      return this._callContextMethod("restore", e);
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
    rotateTransform(...e) {
      return this._callContextMethod("rotate", e);
    }
    scaleTransform(...e) {
      return this._callContextMethod("scale", e);
    }
    setTransform(...e) {
      return this._callContextMethod("setTransform", e);
    }
    transform(...e) {
      return this._callContextMethod("transform", e);
    }
    translateTransform(...e) {
      return this._callContextMethod("translate", e);
    }
    clear() {
      return this._callContextMethod("clear", []);
    }
    get fillStyle() {
      return this._context.fillStyle;
    }
    set fillStyle(e) {
      this._context.fillStyle = e;
    }
    get strokeStyle() {
      return this._context.strokeStyle;
    }
    set strokeStyle(e) {
      this._context.strokeStyle = e;
    }
    clone(e = false) {
      return e ? new Graphics(this._context.clone()) : ((this._ownedContext = null), new Graphics(this._context));
    }
    lineStyle(e, t, r) {
      deprecation(
        v8_0_0,
        "Graphics#lineStyle is no longer needed. Use Graphics#setStrokeStyle to set the stroke style.",
      );
      let a = {};
      if (e) {
        a.width = e;
      }
      if (t) {
        a.color = t;
      }
      if (r) {
        a.alpha = r;
      }
      this.context.strokeStyle = a;
      return this;
    }
    beginFill(e, t) {
      deprecation(
        v8_0_0,
        "Graphics#beginFill is no longer needed. Use Graphics#fill to fill the shape with the desired style.",
      );
      let r = {};
      if (e !== void 0) {
        r.color = e;
      }
      if (t !== void 0) {
        r.alpha = t;
      }
      this.context.fillStyle = r;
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
    drawCircle(...e) {
      deprecation(v8_0_0, "Graphics#drawCircle has been renamed to Graphics#circle");
      return this._callContextMethod("circle", e);
    }
    drawEllipse(...e) {
      deprecation(v8_0_0, "Graphics#drawEllipse has been renamed to Graphics#ellipse");
      return this._callContextMethod("ellipse", e);
    }
    drawPolygon(...e) {
      deprecation(v8_0_0, "Graphics#drawPolygon has been renamed to Graphics#poly");
      return this._callContextMethod("poly", e);
    }
    drawRect(...e) {
      deprecation(v8_0_0, "Graphics#drawRect has been renamed to Graphics#rect");
      return this._callContextMethod("rect", e);
    }
    drawRoundedRect(...e) {
      deprecation(v8_0_0, "Graphics#drawRoundedRect has been renamed to Graphics#roundRect");
      return this._callContextMethod("roundRect", e);
    }
    drawStar(...e) {
      deprecation(v8_0_0, "Graphics#drawStar has been renamed to Graphics#star");
      return this._callContextMethod("star", e);
    }
  };
});
