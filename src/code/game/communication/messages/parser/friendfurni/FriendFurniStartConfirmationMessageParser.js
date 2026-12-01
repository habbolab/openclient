var FriendFurniStartConfirmationMessageParser = class {
  static {
    __name(this, "FriendFurniStartConfirmationMessageParser");
  }
  _stuffId = -1;
  _isOwner = false;
  get stuffId() {
    return this._stuffId;
  }
  get isOwner() {
    return this._isOwner;
  }
  flush() {
    this._stuffId = -1;
    this._isOwner = false;
    return true;
  }
  parse(e) {
    this._stuffId = e.readInteger();
    this._isOwner = e.readBoolean();
    return true;
  }
};
