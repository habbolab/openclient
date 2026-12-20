var SectionParam = class SectionParam {
  constructor(sourceTypeSelectorParam = null, expandMode = 0, headerOptionLeft = null, titleYOffset = 0) {
    this._sourceTypeSelectorParam = sourceTypeSelectorParam;
    this._expandMode = expandMode;
    this._headerOptionLeft = headerOptionLeft;
    this._titleYOffset = titleYOffset;
  }
  static {
    __name(this, "SectionParam");
  }
  static DEFAULT = new SectionParam(null, 0);
  static COLLAPSED = new SectionParam(null, 1);
  static EXPANDED = new SectionParam(null, 2);
  static EXPAND_MODE_NONE = 0;
  static EXPAND_MODE_COLLAPSED = 1;
  static EXPAND_MODE_EXPANDED = 2;
  _miscHeaderOptions = [];
  _titleTextColor = TextParam.NO_COLOR_OVERRIDE;
  get expandMode() {
    return this._expandMode;
  }
  get sourceTypeSelectorParam() {
    return this._sourceTypeSelectorParam;
  }
  set expandMode(expandMode) {
    this._expandMode = expandMode;
  }
  set sourceTypeSelectorParam(sourceTypeSelectorParam) {
    this._sourceTypeSelectorParam = sourceTypeSelectorParam;
  }
  addHeaderOption(wiredUIPreset) {
    this._miscHeaderOptions.push(wiredUIPreset);
  }
  get miscHeaderOptions() {
    return this._miscHeaderOptions;
  }
  get headerOptionLeft() {
    return this._headerOptionLeft;
  }
  get titleYOffset() {
    return this._titleYOffset;
  }
  get titleTextColor() {
    return this._titleTextColor;
  }
  set titleTextColor(color) {
    this._titleTextColor = color >>> 0;
  }
  set headerOptionLeft(headerOptionLeft) {
    this._headerOptionLeft = headerOptionLeft;
  }
  set titleYOffset(titleYOffset) {
    this._titleYOffset = titleYOffset;
  }
};
