var CheckboxOptionParam = class {
  constructor(e, t = -1, r = null, a = null) {
    this._text = e;
    this._id = t;
    this._extra1 = r;
    this._extra2 = a;
  }
  static {
    __name(this, "CheckboxOptionParam");
  }
  _iconAssetName = null;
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
  get id() {
    return this._id;
  }
  set id(e) {
    this._id = e;
  }
};
