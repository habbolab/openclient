var HelpUserData = class {
  static {
    __name(this, "HelpUserData");
  }
  _userId;
  _userName;
  _figure;
  constructor(e) {
    this._userId = e.readInteger();
    this._userName = e.readString();
    this._figure = e.readString();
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
