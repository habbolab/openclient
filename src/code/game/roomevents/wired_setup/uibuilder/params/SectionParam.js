var SectionParam = class SectionParam {
  constructor(e = null, t = 0, r = null, a = 0) {
    this._r4f552130825a20 = e;
    this._r01f8c5486d25d7 = t;
    this._headerOptionLeft = r;
    this._rc64ca97d65da6c = a;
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
  _r4acaa39b76d826 = [];
  _r88a3307cb1ede3 = TextParam.NO_COLOR_OVERRIDE;
  get expandMode() {
    return this._r01f8c5486d25d7;
  }
  get sourceTypeSelectorParam() {
    return this._r4f552130825a20;
  }
  set expandMode(e) {
    this._r01f8c5486d25d7 = e;
  }
  set sourceTypeSelectorParam(e) {
    this._r4f552130825a20 = e;
  }
  addHeaderOption(e) {
    this._r4acaa39b76d826.push(e);
  }
  get miscHeaderOptions() {
    return this._r4acaa39b76d826;
  }
  get headerOptionLeft() {
    return this._headerOptionLeft;
  }
  get titleYOffset() {
    return this._rc64ca97d65da6c;
  }
  get titleTextColor() {
    return this._r88a3307cb1ede3;
  }
  set titleTextColor(e) {
    this._r88a3307cb1ede3 = e >>> 0;
  }
  set headerOptionLeft(e) {
    this._headerOptionLeft = e;
  }
  set titleYOffset(e) {
    this._rc64ca97d65da6c = e;
  }
};
