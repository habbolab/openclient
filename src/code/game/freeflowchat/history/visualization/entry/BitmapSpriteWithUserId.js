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
  set canIgnore(e) {
    this._canIgnore = e;
  }
  get userName() {
    return this._userName;
  }
  set userName(e) {
    this._userName = e;
  }
  get userIndex() {
    return this._userIndex;
  }
  set userIndex(e) {
    this._userIndex = e;
  }
  get webId() {
    return this._webId;
  }
  set webId(e) {
    this._webId = e;
  }
  get roomId() {
    return this._roomId;
  }
  set roomId(e) {
    this._roomId = e;
  }
};
