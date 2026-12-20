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
  set radius(e) {
    let t = StrokeController.clampNumber(e);
    if (this._radius !== t) {
      this._radius = t;
      this.invalidate();
    }
  }
  get strokeThickness() {
    return this._strokeThickness;
  }
  set strokeThickness(e) {
    let t = StrokeController.clampNumber(e);
    if (this._strokeThickness !== t) {
      this._strokeThickness = t;
      this.invalidate();
    }
  }
  get sides() {
    return this._sides;
  }
  set sides(e) {
    this.setSidesMask(StrokeController.sidesFromString(e));
  }
  get sideMask() {
    return this._sideMask;
  }
  set sideMask(e) {
    this.setSidesMask(StrokeController.normalizeSideMask(e));
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    this._radius = 0;
    this._strokeThickness = 0;
    this._sides = StrokeController.SIDES_ALL;
    this._sideMask = StrokeController.SIDE_MASK_ALL;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
  static sidesFromString(e) {
    if (e == null) return this.SIDE_MASK_ALL;
    let t = e.trim().toLowerCase();
    if (t === "" || t === this.SIDES_ALL) return this.SIDE_MASK_ALL;
    let r = 0;
    for (let a of t.split(","))
      switch (a.trim()) {
        case this.SIDES_ALL:
          return this.SIDE_MASK_ALL;
        case "top":
          r |= this.SIDE_TOP;
          break;
        case "right":
          r |= this.SIDE_RIGHT;
          break;
        case "bottom":
          r |= this.SIDE_BOTTOM;
          break;
        case "left":
          r |= this.SIDE_LEFT;
          break;
      }
    return r === 0 ? this.SIDE_MASK_ALL : r;
  }
  get properties() {
    let e = [...super.properties];
    e.push(this.createProperty(PropertyKeys.RADIUS, this._radius));
    e.push(this.createProperty(PropertyKeys.STROKE_THICKNESS, this._strokeThickness));
    e.push(this.createProperty(PropertyKeys.SIDES, this._sides));
    return e;
  }
  set properties(e) {
    let t = false;
    for (let r of e)
      switch (r.key) {
        case PropertyKeys.RADIUS: {
          let a = StrokeController.clampNumber(Number(r.value));
          if (this._radius !== a) {
            this._radius = a;
            t = true;
          }
          break;
        }
        case PropertyKeys.STROKE_THICKNESS: {
          let a = StrokeController.clampNumber(Number(r.value));
          if (this._strokeThickness !== a) {
            this._strokeThickness = a;
            t = true;
          }
          break;
        }
        case PropertyKeys.SIDES:
          if (this.updateSides(StrokeController.sidesFromString(String(r.value)))) {
            t = true;
          }
          break;
      }
    if (t) {
      this.invalidate();
    }
    super.properties = e;
  }
  static clampNumber(e) {
    return Number.isNaN(e) ? 0 : Math.max(0, e);
  }
  static normalizeSideMask(e) {
    let t = (e >>> 0) & this.SIDE_MASK_ALL;
    return t === 0 ? this.SIDE_MASK_ALL : t;
  }
  static sidesToString(e) {
    e = this.normalizeSideMask(e);
    if (e === this.SIDE_MASK_ALL) return this.SIDES_ALL;
    let t = [];
    if ((e & this.SIDE_TOP) !== 0) {
      t.push(this.SIDE_NAMES[0]);
    }
    if ((e & this.SIDE_RIGHT) !== 0) {
      t.push(this.SIDE_NAMES[1]);
    }
    if ((e & this.SIDE_BOTTOM) !== 0) {
      t.push(this.SIDE_NAMES[2]);
    }
    if ((e & this.SIDE_LEFT) !== 0) {
      t.push(this.SIDE_NAMES[3]);
    }
    return t.join(",");
  }
  setSidesMask(e) {
    if (this.updateSides(e)) {
      this.invalidate();
    }
  }
  updateSides(sideMask) {
    sideMask = StrokeController.normalizeSideMask(sideMask);
    let t = StrokeController.sidesToString(sideMask);
    return this._sideMask !== sideMask || this._sides !== t
      ? ((this._sideMask = sideMask), (this._sides = t), true)
      : false;
  }
};
