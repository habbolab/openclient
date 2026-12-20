var CheckboxOptionParam = class {
  constructor(text, id = -1, extra1 = null, extra2 = null) {
    this._text = text;
    this._id = id;
    this._extra1 = extra1;
    this._extra2 = extra2;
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
  set iconAssetName(iconAssetName) {
    this._iconAssetName = iconAssetName;
  }
  get extra1() {
    return this._extra1;
  }
  set extra1(extra1) {
    this._extra1 = extra1;
  }
  get extra2() {
    return this._extra2;
  }
  set extra2(extra2) {
    this._extra2 = extra2;
  }
  get id() {
    return this._id;
  }
  set id(id) {
    this._id = id;
  }
};
