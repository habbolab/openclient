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
  parse(wrapper) {
    this._userFriendLimit = wrapper.readInteger();
    this._normalFriendLimit = wrapper.readInteger();
    this._extendedFriendLimit = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._categories.push(new FriendCategoryData(wrapper));
    return true;
  }
};
