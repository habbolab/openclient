var FollowFriendMessageComposer = class {
  static {
    __name(this, "FollowFriendMessageComposer");
  }
  _array;
  constructor(friendId) {
    this._array = [friendId];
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
