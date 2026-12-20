var BitmapFillController = class BitmapFillController extends StaticBitmapWrapperController {
  static {
    __name(this, "BitmapFillController");
  }
  static FILL_MODE_STRETCH = "stretch";
  static FILL_MODE_TILE = "tile";
  static FILL_MODE_CENTER = "center";
  static FILL_MODE_COVER = "cover";
  static FILL_MODE_CONTAIN = "contain";
  static FILL_MODES = [
    BitmapFillController.FILL_MODE_STRETCH,
    BitmapFillController.FILL_MODE_TILE,
    BitmapFillController.FILL_MODE_CENTER,
    BitmapFillController.FILL_MODE_COVER,
    BitmapFillController.FILL_MODE_CONTAIN,
  ];
  _fillMode = BitmapFillController.FILL_MODE_STRETCH;
  _tint = false;
  _spacing = 0;
  get fillMode() {
    return this._fillMode;
  }
  set fillMode(e) {
    let t = BitmapFillController.normalizeFillMode(e);
    if (this._fillMode !== t) {
      this._fillMode = t;
      this.invalidate();
    }
  }
  get tint() {
    return this._tint;
  }
  set tint(tint) {
    if (this._tint !== tint) {
      this._tint = tint;
      this.invalidate();
    }
  }
  get spacing() {
    return this._spacing;
  }
  set spacing(e) {
    let t = BitmapFillController.normalizeSpacing(e);
    if (this._spacing !== t) {
      this._spacing = t;
      this.invalidate();
    }
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    let propertyDefaults = s.getWindowFactory().getThemeManager().getPropertyDefaults(r);
    this._fillMode = BitmapFillController.normalizeFillMode(
      String(propertyDefaults.get(PropertyKeys.BITMAP_FILL_MODE).value),
    );
    this._tint = BitmapFillController.parseBoolean(propertyDefaults.get(PropertyKeys.TINT).value);
    this._spacing = BitmapFillController.normalizeSpacing(
      Number(propertyDefaults.get(PropertyKeys.ITEM_SPACING).value),
    );
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
  static normalizeFillMode(e) {
    return this.FILL_MODES.includes(e) ? e : this.FILL_MODE_STRETCH;
  }
  static normalizeSpacing(e) {
    return Number.isNaN(e) ? 0 : Math.max(0, e);
  }
  static parseBoolean(e) {
    if (typeof e == "boolean") return e;
    if (typeof e == "string") {
      let t = e.trim().toLowerCase();
      return t === "true" || t === "1";
    }
    return !!e;
  }
  get properties() {
    let e = [...super.properties];
    e.push(this.createProperty(PropertyKeys.BITMAP_FILL_MODE, this._fillMode));
    e.push(this.createProperty(PropertyKeys.TINT, this._tint));
    e.push(this.createProperty(PropertyKeys.ITEM_SPACING, this._spacing));
    return e;
  }
  set properties(e) {
    let t = false;
    for (let r of e)
      switch (r.key) {
        case PropertyKeys.BITMAP_FILL_MODE: {
          let a = BitmapFillController.normalizeFillMode(String(r.value));
          if (this._fillMode !== a) {
            this._fillMode = a;
            t = true;
          }
          break;
        }
        case PropertyKeys.TINT: {
          let a = BitmapFillController.parseBoolean(r.value);
          if (this._tint !== a) {
            this._tint = a;
            t = true;
          }
          break;
        }
        case PropertyKeys.ITEM_SPACING: {
          let a = BitmapFillController.normalizeSpacing(Number(r.value));
          if (this._spacing !== a) {
            this._spacing = a;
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
