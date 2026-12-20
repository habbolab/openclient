var BitmapSpriteWithUserId = class extends Bitmap {
  static {
    __name(this, "BitmapSpriteWithUserId");
  }
  _userIndex = 0;
  _webId = 0;
  _roomId = 0;
  _canIgnore = false;
  _userName = "";
  get canIgnore() {
    return this._canIgnore;
  }
  set canIgnore(canIgnore) {
    this._canIgnore = canIgnore;
  }
  get userName() {
    return this._userName;
  }
  set userName(userName) {
    this._userName = userName;
  }
  get userIndex() {
    return this._userIndex;
  }
  set userIndex(userIndex) {
    this._userIndex = userIndex;
  }
  get webId() {
    return this._webId;
  }
  set webId(webId) {
    this._webId = webId;
  }
  get roomId() {
    return this._roomId;
  }
  set roomId(roomId) {
    this._roomId = roomId;
  }
};
