var Theme = class {
  constructor(name, isReal, baseStyle, styleCount, propertyDefaults) {
    this._name = name;
    this._isReal = isReal;
    this._baseStyle = baseStyle;
    this._styleCount = styleCount;
    this._propertyDefaults = propertyDefaults;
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
  coversStyle(style) {
    return style >= this._baseStyle && style < this._baseStyle + this._styleCount;
  }
};
