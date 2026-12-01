var MessengerInitMessageParser = class {
  static {
    __name(this, "MessengerInitMessageParser");
  }
  _userFriendLimit = 0;
  _normalFriendLimit = 0;
  _extendedFriendLimit = 0;
  _categories = [];
  get userFriendLimit() {
    return this._userFriendLimit;
  }
  get normalFriendLimit() {
    return this._normalFriendLimit;
  }
  get extendedFriendLimit() {
    return this._extendedFriendLimit;
  }
  get categories() {
    return this._categories;
  }
  flush() {
    this._categories = [];
    return true;
  }
  parse(e) {
    this._userFriendLimit = e.readInteger();
    this._normalFriendLimit = e.readInteger();
    this._extendedFriendLimit = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._categories.push(new FriendCategoryData(e));
    return true;
  }
};
