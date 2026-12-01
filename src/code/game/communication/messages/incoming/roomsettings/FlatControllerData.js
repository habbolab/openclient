var FlatControllerData = class {
  static {
    __name(this, "FlatControllerData");
  }
  _userId;
  _userName;
  _selected = false;
  constructor(e) {
    this._userId = e.readInteger();
    this._userName = e.readString();
  }
  get userId() {
    return this._userId;
  }
  get userName() {
    return this._userName;
  }
  get selected() {
    return this._selected;
  }
  set selected(e) {
    this._selected = e;
  }
};
