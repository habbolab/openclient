var FriendRequestsDeps = class {
  static {
    __name(this, "FriendRequestsDeps");
  }
  _friendList;
  constructor(e) {
    this._friendList = e;
  }
  get view() {
    return this._friendList.tabs.findTab(FriendListTabId.TABID_FRIEND_REQUESTS)?.tabView;
  }
};
