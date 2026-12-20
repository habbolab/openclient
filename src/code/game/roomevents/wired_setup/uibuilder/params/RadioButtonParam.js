var RadioButtonParam = class {
  constructor(id, text, extra1 = null, extra2 = null, newLine = false) {
    this._id = id;
    this._text = text;
    this._extra1 = extra1;
    this._extra2 = extra2;
    this._newLine = newLine;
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
  get newLine() {
    return this._newLine;
  }
  set newLine(newLine) {
    this._newLine = newLine;
  }
};
