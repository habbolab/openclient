var FollowFriendMessageComposer = class {
  static {
    __name(this, "FollowFriendMessageComposer");
  }
  _array;
  constructor(e) {
    this._array = [e];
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
