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
  set fillMode(fillMode) {
    let normalizedFillMode = BitmapFillController.normalizeFillMode(fillMode);
    if (this._fillMode !== normalizedFillMode) {
      this._fillMode = normalizedFillMode;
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
  set spacing(spacing) {
    let normalizedSpacing = BitmapFillController.normalizeSpacing(spacing);
    if (this._spacing !== normalizedSpacing) {
      this._spacing = normalizedSpacing;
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
    let propertyDefaults = context.getWindowFactory().getThemeManager().getPropertyDefaults(style);
    this._fillMode = BitmapFillController.normalizeFillMode(
      String(propertyDefaults.get(PropertyKeys.BITMAP_FILL_MODE).value),
    );
    this._tint = BitmapFillController.parseBoolean(propertyDefaults.get(PropertyKeys.TINT).value);
    this._spacing = BitmapFillController.normalizeSpacing(
      Number(propertyDefaults.get(PropertyKeys.ITEM_SPACING).value),
    );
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
  static normalizeFillMode(fillMode) {
    return this.FILL_MODES.includes(fillMode) ? fillMode : this.FILL_MODE_STRETCH;
  }
  static normalizeSpacing(spacing) {
    return Number.isNaN(spacing) ? 0 : Math.max(0, spacing);
  }
  static parseBoolean(value) {
    if (typeof value == "boolean") return value;
    if (typeof value == "string") {
      let text = value.trim().toLowerCase();
      return text === "true" || text === "1";
    }
    return !!value;
  }
  get properties() {
    let properties = [...super.properties];
    properties.push(this.createProperty(PropertyKeys.BITMAP_FILL_MODE, this._fillMode));
    properties.push(this.createProperty(PropertyKeys.TINT, this._tint));
    properties.push(this.createProperty(PropertyKeys.ITEM_SPACING, this._spacing));
    return properties;
  }
  set properties(properties) {
    let changed = false;
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.BITMAP_FILL_MODE: {
          let fillMode = BitmapFillController.normalizeFillMode(String(property.value));
          if (this._fillMode !== fillMode) {
            this._fillMode = fillMode;
            changed = true;
          }
          break;
        }
        case PropertyKeys.TINT: {
          let tint = BitmapFillController.parseBoolean(property.value);
          if (this._tint !== tint) {
            this._tint = tint;
            changed = true;
          }
          break;
        }
        case PropertyKeys.ITEM_SPACING: {
          let spacing = BitmapFillController.normalizeSpacing(Number(property.value));
          if (this._spacing !== spacing) {
            this._spacing = spacing;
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
