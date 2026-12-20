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
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._cats.push(new FriendCategoryData(wrapper));
    let updateCount = wrapper.readInteger();
    for (let i = 0; i < updateCount; i++) {
      let updateType = wrapper.readInteger();
      if (updateType === -1) {
        this._removedFriendIds.push(wrapper.readInteger());
      } else {
        if (updateType === 0) {
          this._updatedFriends.push(new FriendData(wrapper));
        } else {
          if (updateType === 1) {
            this._addedFriends.push(new FriendData(wrapper));
          }
        }
      }
    }
    return true;
  }
};
