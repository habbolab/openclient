var FriendCategoriesDeps = class {
  static {
    __name(this, "FriendCategoriesDeps");
  }
  _friendList;
  constructor(friendList) {
    this._friendList = friendList;
  }
  get view() {
    return this._friendList.tabs.findTab(FriendListTabId.TABID_FRIENDS)?.tabView;
  }
  get messenger() {
    return this._friendList.messenger;
  }
  get notifications() {
    return this._friendList.notifications;
  }
  get avatarManager() {
    return this._friendList.avatarManager;
  }
  get localizations() {
    return this._friendList.localization;
  }
};
