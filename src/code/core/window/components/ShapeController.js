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
  set shape(shape) {
    let normalizedShape = ShapeController.normalizeShape(shape);
    if (this._shape !== normalizedShape) {
      this._shape = normalizedShape;
      this.invalidate();
    }
  }
  get radius() {
    return this._radius;
  }
  set radius(radius) {
    let clampedRadius = ShapeController.clampNumber(radius);
    if (this._radius !== clampedRadius) {
      this._radius = clampedRadius;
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
  set strokeHsvShade(strokeHsvShade) {
    let shade = Number.isNaN(strokeHsvShade) ? 0 : strokeHsvShade;
    if (this._strokeHsvShade !== shade) {
      this._strokeHsvShade = shade;
      this.invalidate();
    }
  }
  get strokeThickness() {
    return this._strokeThickness;
  }
  set strokeThickness(strokeThickness) {
    let clampedThickness = ShapeController.clampNumber(strokeThickness);
    if (this._strokeThickness !== clampedThickness) {
      this._strokeThickness = clampedThickness;
      this.invalidate();
    }
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    this._shape = ShapeController.SHAPE_RECTANGLE;
    this._radius = 0;
    this._strokeColor = 4278190080;
    this._strokeHsvShade = 0;
    this._strokeThickness = 0;
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
    this._pixelHitTestEnabled = true;
  }
  static normalizeShape(shape) {
    return this.VALID_SHAPES.includes(shape) ? shape : this.SHAPE_RECTANGLE;
  }
  static clampNumber(value) {
    return Number.isNaN(value) ? 0 : Math.max(0, value);
  }
  get properties() {
    let properties = [...super.properties];
    properties.push(this.createProperty(PropertyKeys.SHAPE, this._shape));
    properties.push(this.createProperty(PropertyKeys.RADIUS, this._radius));
    properties.push(this.createProperty(PropertyKeys.STROKE_COLOR, this._strokeColor));
    properties.push(this.createProperty(PropertyKeys.STROKE_HSV_SHADE, this._strokeHsvShade));
    properties.push(this.createProperty(PropertyKeys.STROKE_THICKNESS, this._strokeThickness));
    return properties;
  }
  set properties(properties) {
    let changed = false;
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.SHAPE: {
          let shape = ShapeController.normalizeShape(String(property.value));
          if (this._shape !== shape) {
            this._shape = shape;
            changed = true;
          }
          break;
        }
        case PropertyKeys.RADIUS: {
          let radius = ShapeController.clampNumber(Number(property.value));
          if (this._radius !== radius) {
            this._radius = radius;
            changed = true;
          }
          break;
        }
        case PropertyKeys.STROKE_COLOR: {
          let strokeColor = Number(property.value) >>> 0;
          if (this._strokeColor !== strokeColor) {
            this._strokeColor = strokeColor;
            changed = true;
          }
          break;
        }
        case PropertyKeys.STROKE_HSV_SHADE: {
          let shadeValue = Number(property.value);
          let shade = Number.isNaN(shadeValue) ? 0 : shadeValue;
          if (this._strokeHsvShade !== shade) {
            this._strokeHsvShade = shade;
            changed = true;
          }
          break;
        }
        case PropertyKeys.STROKE_THICKNESS: {
          let strokeThickness = ShapeController.clampNumber(Number(property.value));
          if (this._strokeThickness !== strokeThickness) {
            this._strokeThickness = strokeThickness;
            changed = true;
          }
          break;
        }
      }
    if (changed) {
      this.invalidate();
    }
    super.properties = properties;
  }
};
