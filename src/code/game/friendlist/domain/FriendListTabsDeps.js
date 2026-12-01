var FriendListTabsDeps = class {
  static {
    __name(this, "FriendListTabsDeps");
  }
  _friendList;
  _host;
  constructor(e, t) {
    this._friendList = e;
    this._host = t;
  }
  getFriendList() {
    return this._friendList;
  }
  getWindowHeight() {
    return this._host.view?.mainWindow?.height ?? 0;
  }
};
