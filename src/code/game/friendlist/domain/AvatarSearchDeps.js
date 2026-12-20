var AvatarSearchDeps = class {
  static {
    __name(this, "AvatarSearchDeps");
  }
  _friendList;
  constructor(friendList) {
    this._friendList = friendList;
  }
  get view() {
    return this._friendList.tabs.findTab(FriendListTabId.TABID_SEARCH)?.tabView;
  }
};
