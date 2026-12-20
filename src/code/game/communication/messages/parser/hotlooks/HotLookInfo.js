var HotLookInfo = class {
  static {
    __name(this, "HotLookInfo");
  }
  _gender;
  _figureString;
  constructor(wrapper) {
    this._gender = wrapper.readString();
    this._figureString = wrapper.readString();
  }
  get gender() {
    return this._gender;
  }
  get figureString() {
    return this._figureString;
  }
};
