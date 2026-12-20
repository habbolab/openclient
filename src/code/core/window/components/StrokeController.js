var StrokeController = class StrokeController extends WindowController {
  static {
    __name(this, "StrokeController");
  }
  static SIDE_TOP = 1;
  static SIDE_RIGHT = 2;
  static SIDE_BOTTOM = 4;
  static SIDE_LEFT = 8;
  static SIDES_ALL = "all";
  static SIDE_NAMES = ["top", "right", "bottom", "left"];
  static SIDE_MASK_ALL = this.SIDE_TOP | this.SIDE_RIGHT | this.SIDE_BOTTOM | this.SIDE_LEFT;
  _radius = 0;
  _strokeThickness = 0;
  _sides = StrokeController.SIDES_ALL;
  _sideMask = StrokeController.SIDE_MASK_ALL;
  get radius() {
    return this._radius;
  }
  set radius(radius) {
    let clampedRadius = StrokeController.clampNumber(radius);
    if (this._radius !== clampedRadius) {
      this._radius = clampedRadius;
      this.invalidate();
    }
  }
  get strokeThickness() {
    return this._strokeThickness;
  }
  set strokeThickness(strokeThickness) {
    let clampedThickness = StrokeController.clampNumber(strokeThickness);
    if (this._strokeThickness !== clampedThickness) {
      this._strokeThickness = clampedThickness;
      this.invalidate();
    }
  }
  get sides() {
    return this._sides;
  }
  set sides(sides) {
    this.setSidesMask(StrokeController.sidesFromString(sides));
  }
  get sideMask() {
    return this._sideMask;
  }
  set sideMask(sideMask) {
    this.setSidesMask(StrokeController.normalizeSideMask(sideMask));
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
    this._radius = 0;
    this._strokeThickness = 0;
    this._sides = StrokeController.SIDES_ALL;
    this._sideMask = StrokeController.SIDE_MASK_ALL;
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
  }
  static sidesFromString(sides) {
    if (sides == null) return this.SIDE_MASK_ALL;
    let normalizedSides = sides.trim().toLowerCase();
    if (normalizedSides === "" || normalizedSides === this.SIDES_ALL) return this.SIDE_MASK_ALL;
    let mask = 0;
    for (let side of normalizedSides.split(","))
      switch (side.trim()) {
        case this.SIDES_ALL:
          return this.SIDE_MASK_ALL;
        case "top":
          mask |= this.SIDE_TOP;
          break;
        case "right":
          mask |= this.SIDE_RIGHT;
          break;
        case "bottom":
          mask |= this.SIDE_BOTTOM;
          break;
        case "left":
          mask |= this.SIDE_LEFT;
          break;
      }
    return mask === 0 ? this.SIDE_MASK_ALL : mask;
  }
  get properties() {
    let properties = [...super.properties];
    properties.push(this.createProperty(PropertyKeys.RADIUS, this._radius));
    properties.push(this.createProperty(PropertyKeys.STROKE_THICKNESS, this._strokeThickness));
    properties.push(this.createProperty(PropertyKeys.SIDES, this._sides));
    return properties;
  }
  set properties(properties) {
    let changed = false;
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.RADIUS: {
          let radius = StrokeController.clampNumber(Number(property.value));
          if (this._radius !== radius) {
            this._radius = radius;
            changed = true;
          }
          break;
        }
        case PropertyKeys.STROKE_THICKNESS: {
          let strokeThickness = StrokeController.clampNumber(Number(property.value));
          if (this._strokeThickness !== strokeThickness) {
            this._strokeThickness = strokeThickness;
            changed = true;
          }
          break;
        }
        case PropertyKeys.SIDES:
          if (this.updateSides(StrokeController.sidesFromString(String(property.value)))) {
            changed = true;
          }
          break;
      }
    if (changed) {
      this.invalidate();
    }
    super.properties = properties;
  }
  static clampNumber(value) {
    return Number.isNaN(value) ? 0 : Math.max(0, value);
  }
  static normalizeSideMask(sideMask) {
    let mask = (sideMask >>> 0) & this.SIDE_MASK_ALL;
    return mask === 0 ? this.SIDE_MASK_ALL : mask;
  }
  static sidesToString(sideMask) {
    sideMask = this.normalizeSideMask(sideMask);
    if (sideMask === this.SIDE_MASK_ALL) return this.SIDES_ALL;
    let sideNames = [];
    if ((sideMask & this.SIDE_TOP) !== 0) {
      sideNames.push(this.SIDE_NAMES[0]);
    }
    if ((sideMask & this.SIDE_RIGHT) !== 0) {
      sideNames.push(this.SIDE_NAMES[1]);
    }
    if ((sideMask & this.SIDE_BOTTOM) !== 0) {
      sideNames.push(this.SIDE_NAMES[2]);
    }
    if ((sideMask & this.SIDE_LEFT) !== 0) {
      sideNames.push(this.SIDE_NAMES[3]);
    }
    return sideNames.join(",");
  }
  setSidesMask(sideMask) {
    if (this.updateSides(sideMask)) {
      this.invalidate();
    }
  }
  updateSides(sideMask) {
    sideMask = StrokeController.normalizeSideMask(sideMask);
    let sides = StrokeController.sidesToString(sideMask);
    return this._sideMask !== sideMask || this._sides !== sides
      ? ((this._sideMask = sideMask), (this._sides = sides), true)
      : false;
  }
};
