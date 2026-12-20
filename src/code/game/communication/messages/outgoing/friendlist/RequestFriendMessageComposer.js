var RequestFriendMessageComposer = class {
  static {
    __name(this, "RequestFriendMessageComposer");
  }
  _array;
  constructor(avatarName) {
    this._array = [avatarName];
  }
  get disposed() {
    return false;
  }
  dispose() {
    this._array = [];
  }
  getMessageArray() {
    return this._array;
  }
};
