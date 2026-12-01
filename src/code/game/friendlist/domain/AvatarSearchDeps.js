var AvatarSearchDeps = class {
  static {
    __name(this, "AvatarSearchDeps");
  }
  _friendList;
  constructor(e) {
    this._friendList = e;
  }
  get view() {
    return this._friendList.tabs.findTab(FriendListTabId.TABID_SEARCH)?.tabView;
  }
};
