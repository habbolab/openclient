var FriendRequestsDeps = class {
  static {
    __name(this, "FriendRequestsDeps");
  }
  _friendList;
  constructor(friendList) {
    this._friendList = friendList;
  }
  get view() {
    return this._friendList.tabs.findTab(FriendListTabId.TABID_FRIEND_REQUESTS)?.tabView;
  }
};
