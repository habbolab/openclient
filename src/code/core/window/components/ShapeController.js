var ShapeController = class ShapeController extends ContainerController {
  static {
    __name(this, "ShapeController");
  }
  static SHAPE_RECTANGLE = "rectangle";
  static SHAPE_ROUND_RECTANGLE = "round_rectangle";
  static SHAPE_ELLIPSE = "ellipse";
  static SHAPE_RHOMBUS = "rhombus";
  static VALID_SHAPES = [this.SHAPE_RECTANGLE, this.SHAPE_ROUND_RECTANGLE, this.SHAPE_ELLIPSE, this.SHAPE_RHOMBUS];
  _shape = ShapeController.SHAPE_RECTANGLE;
  _radius = 0;
  _strokeColor = 4278190080;
  _strokeHsvShade = 0;
  _strokeThickness = 0;
  get shape() {
    return this._shape;
  }
  set shape(e) {
    let t = ShapeController.normalizeShape(e);
    if (this._shape !== t) {
      this._shape = t;
      this.invalidate();
    }
  }
  get radius() {
    return this._radius;
  }
  set radius(e) {
    let t = ShapeController.clampNumber(e);
    if (this._radius !== t) {
      this._radius = t;
      this.invalidate();
    }
  }
  get strokeColor() {
    return this._strokeColor;
  }
  set strokeColor(strokeColor) {
    strokeColor >>>= 0;
    if (this._strokeColor !== strokeColor) {
      this._strokeColor = strokeColor;
      this.invalidate();
    }
  }
  get strokeHsvShade() {
    return this._strokeHsvShade;
  }
  set strokeHsvShade(e) {
    let t = Number.isNaN(e) ? 0 : e;
    if (this._strokeHsvShade !== t) {
      this._strokeHsvShade = t;
      this.invalidate();
    }
  }
  get strokeThickness() {
    return this._strokeThickness;
  }
  set strokeThickness(e) {
    let t = ShapeController.clampNumber(e);
    if (this._strokeThickness !== t) {
      this._strokeThickness = t;
      this.invalidate();
    }
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    this._shape = ShapeController.SHAPE_RECTANGLE;
    this._radius = 0;
    this._strokeColor = 4278190080;
    this._strokeHsvShade = 0;
    this._strokeThickness = 0;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._pixelHitTestEnabled = true;
  }
  static normalizeShape(e) {
    return this.VALID_SHAPES.includes(e) ? e : this.SHAPE_RECTANGLE;
  }
  static clampNumber(e) {
    return Number.isNaN(e) ? 0 : Math.max(0, e);
  }
  get properties() {
    let e = [...super.properties];
    e.push(this.createProperty(PropertyKeys.SHAPE, this._shape));
    e.push(this.createProperty(PropertyKeys.RADIUS, this._radius));
    e.push(this.createProperty(PropertyKeys.STROKE_COLOR, this._strokeColor));
    e.push(this.createProperty(PropertyKeys.STROKE_HSV_SHADE, this._strokeHsvShade));
    e.push(this.createProperty(PropertyKeys.STROKE_THICKNESS, this._strokeThickness));
    return e;
  }
  set properties(e) {
    let t = false;
    for (let r of e)
      switch (r.key) {
        case PropertyKeys.SHAPE: {
          let a = ShapeController.normalizeShape(String(r.value));
          if (this._shape !== a) {
            this._shape = a;
            t = true;
          }
          break;
        }
        case PropertyKeys.RADIUS: {
          let a = ShapeController.clampNumber(Number(r.value));
          if (this._radius !== a) {
            this._radius = a;
            t = true;
          }
          break;
        }
        case PropertyKeys.STROKE_COLOR: {
          let a = Number(r.value) >>> 0;
          if (this._strokeColor !== a) {
            this._strokeColor = a;
            t = true;
          }
          break;
        }
        case PropertyKeys.STROKE_HSV_SHADE: {
          let a = Number(r.value);
          let s = Number.isNaN(a) ? 0 : a;
          if (this._strokeHsvShade !== s) {
            this._strokeHsvShade = s;
            t = true;
          }
          break;
        }
        case PropertyKeys.STROKE_THICKNESS: {
          let a = ShapeController.clampNumber(Number(r.value));
          if (this._strokeThickness !== a) {
            this._strokeThickness = a;
            t = true;
          }
          break;
        }
      }
    if (t) {
      this.invalidate();
    }
    super.properties = e;
  }
};
