var Theme = class {
  constructor(e, t, r, a, s) {
    this._name = e;
    this._isReal = t;
    this._baseStyle = r;
    this._styleCount = a;
    this._propertyDefaults = s;
  }
  static {
    __name(this, "Theme");
  }
  static NONE = "None";
  static ICON = "Icon";
  static LEGACY_BORDER = "Legacy border";
  static VOLTER = "Volter";
  static UBUNTU = "Ubuntu";
  static MISC = "Misc";
  static ILLUMINA_LIGHT = "Illumina Light";
  static ILLUMINA_DARK = "Illumina Dark";
  get name() {
    return this._name;
  }
  get isReal() {
    return this._isReal;
  }
  get baseStyle() {
    return this._baseStyle;
  }
  get styleCount() {
    return this._styleCount;
  }
  get propertyDefaults() {
    return this._propertyDefaults;
  }
  coversStyle(e) {
    return e >= this._baseStyle && e < this._baseStyle + this._styleCount;
  }
};
