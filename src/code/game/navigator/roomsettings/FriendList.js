var FriendList = class {
  static {
    __name(this, "FriendList");
  }
  _friendNamesById = new Map();
  _list = null;
  onFriendsListFragment(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FriendsListFragmentMessageParser);
    if (t != null && t != null) for (let r of t.friendFragment) this._friendNamesById.set(r.id, r.name);
  }
  onFriendListUpdate(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FriendListUpdateMessageParser);
    if (t != null && t != null) {
      for (let r of t.removedFriendIds) this._friendNamesById.set(r, null);
      for (let r of t.addedFriends) this._friendNamesById.set(r.id, r.name);
      this._list = t.removedFriendIds.length > 0 || t.addedFriends.length > 0 ? null : this._list;
    }
  }
  get list() {
    if (this._list == null) {
      this._list = [];
      for (let [e, t] of this._friendNamesById.entries())
        if (t != null) {
          this._list.push(new FriendEntryData(e, t));
        }
      this._list.sort((e, t) => e.userName.localeCompare(t.userName, void 0, { sensitivity: "accent" }));
    }
    return this._list;
  }
};
