var FriendList = class {
  static {
    __name(this, "FriendList");
  }
  _friendNamesById = new Map();
  _list = null;
  onFriendsListFragment(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FriendsListFragmentMessageParser);
    if (parser != null && parser != null)
      for (let friend of parser.friendFragment) this._friendNamesById.set(friend.id, friend.name);
  }
  onFriendListUpdate(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FriendListUpdateMessageParser);
    if (parser != null && parser != null) {
      for (let r of parser.removedFriendIds) this._friendNamesById.set(r, null);
      for (let r of parser.addedFriends) this._friendNamesById.set(r.id, r.name);
      this._list = parser.removedFriendIds.length > 0 || parser.addedFriends.length > 0 ? null : this._list;
    }
  }
  get list() {
    if (this._list == null) {
      this._list = [];
      for (let [friendId, friendName] of this._friendNamesById.entries())
        if (friendName != null) {
          this._list.push(new FriendEntryData(friendId, friendName));
        }
      this._list.sort((first, second) =>
        first.userName.localeCompare(second.userName, void 0, { sensitivity: "accent" }),
      );
    }
    return this._list;
  }
};
