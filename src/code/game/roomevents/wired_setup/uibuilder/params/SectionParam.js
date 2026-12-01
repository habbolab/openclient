var SectionParam = class SectionParam {
  constructor(e = null, t = 0, r = null, a = 0) {
    this._sourceTypeSelectorParam = e;
    this._expandMode = t;
    this._headerOptionLeft = r;
    this._titleYOffset = a;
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
  set expandMode(e) {
    this._expandMode = e;
  }
  set sourceTypeSelectorParam(e) {
    this._sourceTypeSelectorParam = e;
  }
  addHeaderOption(e) {
    this._miscHeaderOptions.push(e);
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
  set titleTextColor(e) {
    this._titleTextColor = e >>> 0;
  }
  set headerOptionLeft(e) {
    this._headerOptionLeft = e;
  }
  set titleYOffset(e) {
    this._titleYOffset = e;
  }
};
