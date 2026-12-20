var BannedUserData = class {
  static {
    __name(this, "BannedUserData");
  }
  _userId;
  _userName;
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
};
