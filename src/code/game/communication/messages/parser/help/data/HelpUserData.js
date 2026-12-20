var HelpUserData = class {
  static {
    __name(this, "HelpUserData");
  }
  _userId;
  _userName;
  _figure;
  constructor(wrapper) {
    this._userId = wrapper.readInteger();
    this._userName = wrapper.readString();
    this._figure = wrapper.readString();
  }
  get userId() {
    return this._userId;
  }
  get userName() {
    return this._userName;
  }
  get figure() {
    return this._figure;
  }
};
