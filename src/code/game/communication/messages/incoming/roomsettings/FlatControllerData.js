var FlatControllerData = class {
  static {
    __name(this, "FlatControllerData");
  }
  _userId;
  _userName;
  _selected = false;
  constructor(wrapper) {
    this._userId = wrapper.readInteger();
    this._userName = wrapper.readString();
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
  set selected(selected) {
    this._selected = selected;
  }
};
