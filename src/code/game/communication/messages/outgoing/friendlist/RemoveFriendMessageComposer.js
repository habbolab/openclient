var RemoveFriendMessageComposer = class {
  static {
    __name(this, "RemoveFriendMessageComposer");
  }
  _removedFriends = [];
  get disposed() {
    return false;
  }
  addRemovedFriend(e) {
    this._removedFriends.push(e);
  }
  dispose() {
    this._removedFriends = [];
  }
  getMessageArray() {
    let e = [this._removedFriends.length];
    for (let t of this._removedFriends) e.push(t);
    return e;
  }
};
