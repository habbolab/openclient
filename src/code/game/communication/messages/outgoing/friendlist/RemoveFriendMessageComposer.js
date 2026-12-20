var RemoveFriendMessageComposer = class {
  static {
    __name(this, "RemoveFriendMessageComposer");
  }
  _removedFriends = [];
  get disposed() {
    return false;
  }
  addRemovedFriend(removedFriend) {
    this._removedFriends.push(removedFriend);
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
