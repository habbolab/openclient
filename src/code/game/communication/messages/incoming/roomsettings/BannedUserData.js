var BannedUserData = class {
  static {
    __name(this, "BannedUserData");
  }
  _userId;
  _userName;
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
};
