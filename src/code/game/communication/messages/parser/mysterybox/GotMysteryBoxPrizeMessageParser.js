var GotMysteryBoxPrizeMessageParser = class {
  static {
    __name(this, "GotMysteryBoxPrizeMessageParser");
  }
  _contentType = null;
  _classId = 0;
  flush() {
    this._contentType = null;
    return true;
  }
  parse(e) {
    this._contentType = e.readString();
    this._classId = e.readInteger();
    return true;
  }
  get contentType() {
    return this._contentType;
  }
  get classId() {
    return this._classId;
  }
};
