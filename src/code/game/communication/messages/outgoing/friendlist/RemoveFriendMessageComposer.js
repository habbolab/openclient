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
    let message = [this._removedFriends.length];
    for (let friendId of this._removedFriends) message.push(friendId);
    return message;
  }
};
