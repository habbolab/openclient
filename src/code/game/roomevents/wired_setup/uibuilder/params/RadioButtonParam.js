var RadioButtonParam = class {
  constructor(e, t, r = null, a = null, s = false) {
    this._id = e;
    this._text = t;
    this._extra1 = r;
    this._extra2 = a;
    this._newLine = s;
  }
  static {
    __name(this, "RadioButtonParam");
  }
  _iconAssetName = null;
  get id() {
    return this._id;
  }
  get text() {
    return this._text;
  }
  get iconAssetName() {
    return this._iconAssetName;
  }
  set iconAssetName(e) {
    this._iconAssetName = e;
  }
  get extra1() {
    return this._extra1;
  }
  set extra1(e) {
    this._extra1 = e;
  }
  get extra2() {
    return this._extra2;
  }
  set extra2(e) {
    this._extra2 = e;
  }
  get newLine() {
    return this._newLine;
  }
  set newLine(e) {
    this._newLine = e;
  }
};
