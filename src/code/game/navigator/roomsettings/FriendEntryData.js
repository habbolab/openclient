var FriendEntryData = class {
  constructor(userId, userName) {
    this._userId = userId;
    this._userName = userName;
  }
  static {
    __name(this, "FriendEntryData");
  }
  get userId() {
    return this._userId;
  }
  get userName() {
    return this._userName;
  }
};
