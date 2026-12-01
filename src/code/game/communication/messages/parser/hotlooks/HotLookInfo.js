var HotLookInfo = class {
  static {
    __name(this, "HotLookInfo");
  }
  _gender;
  _figureString;
  constructor(e) {
    this._gender = e.readString();
    this._figureString = e.readString();
  }
  get gender() {
    return this._gender;
  }
  get figureString() {
    return this._figureString;
  }
};
