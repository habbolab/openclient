var FriendListUpdateMessageParser = class {
  static {
    __name(this, "FriendListUpdateMessageParser");
  }
  _cats = [];
  _removedFriendIds = [];
  _addedFriends = [];
  _updatedFriends = [];
  get cats() {
    return this._cats;
  }
  get removedFriendIds() {
    return this._removedFriendIds;
  }
  get addedFriends() {
    return this._addedFriends;
  }
  get updatedFriends() {
    return this._updatedFriends;
  }
  flush() {
    this._cats = [];
    this._removedFriendIds = [];
    this._addedFriends = [];
    this._updatedFriends = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let a = 0; a < t; a++) this._cats.push(new FriendCategoryData(e));
    let r = e.readInteger();
    for (let a = 0; a < r; a++) {
      let s = e.readInteger();
      if (s === -1) {
        this._removedFriendIds.push(e.readInteger());
      } else {
        if (s === 0) {
          this._updatedFriends.push(new FriendData(e));
        } else {
          if (s === 1) {
            this._addedFriends.push(new FriendData(e));
          }
        }
      }
    }
    return true;
  }
};
