var UserPurchasableChatStyleChangedMessageParser = class {
  static {
    __name(this, "UserPurchasableChatStyleChangedMessageParser");
  }
  _added = false;
  _styleId = 0;
  flush() {
    this._added = false;
    this._styleId = 0;
    return true;
  }
  parse(e) {
    this._added = e.readBoolean();
    this._styleId = e.readInteger();
    return true;
  }
  get added() {
    return this._added;
  }
  get styleId() {
    return this._styleId;
  }
};
