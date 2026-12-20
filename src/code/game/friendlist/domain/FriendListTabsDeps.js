var FriendListTabsDeps = class {
  static {
    __name(this, "FriendListTabsDeps");
  }
  _friendList;
  _host;
  constructor(friendList, host) {
    this._friendList = friendList;
    this._host = host;
  }
  getFriendList() {
    return this._friendList;
  }
  getWindowHeight() {
    return this._host.view?.mainWindow?.height ?? 0;
  }
};
